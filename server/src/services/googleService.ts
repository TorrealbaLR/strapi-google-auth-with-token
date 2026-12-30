import type { Core } from '@strapi/strapi';
import { OAuth2Client } from 'google-auth-library';
import { DEFAULT_PICTURE_FOLDER_NAME } from '../constants';
const fs = require('fs');
const rootDir = process.cwd();
const mime = require('mime-types'); //used to detect file's mime type
const stream = require('stream');
const promisify = require('util').promisify;
const axios = require('axios');

export const googleAuthPluginName = 'plugin::strapi-google-auth-with-token';

export const googleCredentialEntityService = `${googleAuthPluginName}.google-credential`;

export const AUTHENTICATED_ROLE_ID = 1;

export const sanitizeUser = async (strapi: Core.Strapi, user: any) => {
	const sanitizedUser = await strapi.contentAPI.sanitize.output(
		user,
		strapi.getModel('plugin::users-permissions.user')
	);

	if (Array.isArray(sanitizedUser)) {
		return sanitizedUser[0];
	}

	return sanitizedUser;
};
/*Add a function to attach an album to a user*/
export const attachAlbum = async (strapi: Core.Strapi, userDocumentId: string, albumDocumentId: string) => {
	await strapi.documents("plugin::users-permissions.user").update({
		documentId: userDocumentId,
		data: {
			albums: { connect: [albumDocumentId] },
		} as any,
	});
};

const extractDeviceId = (body: { deviceId?: unknown } | undefined) => {
	const { deviceId } = body || {};
	return typeof deviceId === 'string' && deviceId.length > 0 ? deviceId : undefined;
};
export default ({ strapi }: { strapi: Core.Strapi }) => ({
	async getGoogleCredentials() {
		let data = await strapi.entityService?.findMany(googleCredentialEntityService);
		return data;
	},

	async auth(body: { token: string; deviceId?: unknown }) {
		if (!body || !body.token) {
			throw new Error('token is required');
		}

		let ticket;
		let credentials: any = await this.getGoogleCredentials();
		if (!credentials) {
			throw new Error('Google credentials not found');
		}
		try {
			const client = new OAuth2Client(credentials.client_id);
			ticket = await client.verifyIdToken({
				idToken: body.token,
				audience: [credentials.client_id],
			});
		} catch (e) {
			throw new Error(
				'Error with invalid token or invalid Google client ID please try again later'
			);
		}

		const payload = ticket.getPayload();

		if (!payload) {
			throw new Error('Error connecting to google please try again');
		}

		const { email, given_name, picture, family_name } = payload;
		const username = email.split('@')[0];

		if (!strapi.entityService) {
			throw new Error('Strapi entity service not found');
		}

		const { fullNameField, firstNameField, lastNameField, pictureField, pictureFolderName } =
			strapi.config.get(googleAuthPluginName) as {
				fullNameField?: string;
				firstNameField?: string;
				middleNameField?: string;
				lastNameField?: string;
				pictureField?: string;
				pictureFolderName?: string;
			};

		let authUser = await strapi.documents('plugin::users-permissions.user').findMany({
			filters: {
				email,
			},
			populate: pictureField
				? {
					[pictureField]: true,
				}
				: undefined,
		});

		if (!authUser || !authUser.length) {
			let userPicture = null;

			if (pictureField && picture && picture.length > 0) {
				try {
					const response = await axios.get(picture, {
						responseType: 'stream',
					});

					const contentType = response.headers['content-type'];
					const extension = mime.extension(contentType);

					const fileName = `${username}.${extension}`;
					let filePath = `${rootDir}/public/uploads/${fileName}`;

					const file = fs.createWriteStream(filePath);
					const finished = promisify(stream.finished);
					response.data.pipe(file);
					await finished(file);

					const mimeType = mime.lookup(filePath);

					const profilesFolderName = pictureFolderName || DEFAULT_PICTURE_FOLDER_NAME;
					let profilesFolder = await strapi.query('plugin::upload.folder').findOne({
						where: {
							name: profilesFolderName,
						},
					});

					// if the folder does not exist, create it
					if (!profilesFolder) {
						profilesFolder = await strapi.query('plugin::upload.folder').create({
							data: {
								name: profilesFolderName,
								path: `/${profilesFolderName}`,
							},
						});
					}

					userPicture = await strapi.plugins.upload.services.upload.upload({
						data: {
							fileInfo: { name: fileName, folder: profilesFolder.id },
						},
						files: {
							filepath: filePath,
							originalFilename: fileName,
							mimetype: mimeType,
						},
					});

					fs.unlinkSync(filePath);
					const addedFields = {
						[fullNameField]: `${given_name} ${family_name}`,
						[firstNameField]: given_name,
						[lastNameField]: family_name,
						[pictureField]: userPicture,
					};

					const createdUser = await strapi.documents('plugin::users-permissions.user').create({
						data: {
							email,
							username: username,
							confirmed: true,
							blocked: false,
							role: AUTHENTICATED_ROLE_ID,
							provider: 'google',
							membertype: 1, //added membertype field to user

							...addedFields,
						} as any,
						populate: pictureField
							? {
								[pictureField]: true,
							}
							: undefined,
					});

					// because the authUser is an array
					authUser = [createdUser];
					// Create a new album for the user
					const newAlbum = await strapi.documents('api::album.album' as any).create({
						data: {
							description: createdUser.email,
							isPrivate: false,
						},
					});
					// Attach the new album to the user
					await attachAlbum(strapi, createdUser.documentId, newAlbum.documentId);

					// Update the last_active field of the user
					await strapi
						.documents("plugin::users-permissions.user")
						.update({
							documentId: createdUser.documentId,
							data: { last_active: new Date() } as any,
						})

				} catch (e) {
					console.error(e);
				}
			}
		}

		const sanitizedUser = await sanitizeUser(strapi, authUser);
		const deviceId = extractDeviceId(body);

		const refresh = await (strapi.sessionManager as any)('users-permissions').generateRefreshToken(
			String(sanitizedUser.id),
			deviceId,
			{ type: 'refresh' }
		);

		return {
			jwt: await strapi.plugin('users-permissions').service('jwt').issue({
				id: sanitizedUser.id,
			}),
			refreshToken: refresh.token,
			user: sanitizedUser,
		};
	},
});
