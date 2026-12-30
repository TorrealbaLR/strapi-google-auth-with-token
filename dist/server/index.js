"use strict";
const googleAuthLibrary = require("google-auth-library");
const bootstrap = ({ strapi }) => {
};
const destroy = ({ strapi }) => {
};
const register = ({ strapi }) => {
};
const config = {
  default: {},
  validator() {
  }
};
const kind = "singleType";
const collectionName = "google_credentials";
const info = {
  singularName: "google-credential",
  pluralName: "google-credentials",
  displayName: "Google Credential",
  description: ""
};
const options = {
  draftAndPublish: false
};
const pluginOptions = {};
const attributes = {
  client_id: {
    type: "string",
    required: true,
    unique: true
  }
};
const googleCredentialSchema = {
  kind,
  collectionName,
  info,
  options,
  pluginOptions,
  attributes
};
const contentTypes = {
  "google-credential": {
    schema: googleCredentialSchema
  }
};
const googleServiceName = "googleService";
const googleAuthPluginName$1 = "strapi-google-auth-with-token";
const googleController = ({ strapi }) => ({
  async auth(ctx) {
    try {
      const res = await strapi.plugin(googleAuthPluginName$1).service(googleServiceName).auth(ctx.request.body);
      ctx.body = res;
    } catch (error) {
      console.error(error);
      ctx.badRequest(error);
    }
  }
});
const controllers = {
  googleController
};
const middlewares = {};
const policies = {};
const contentAPIRoutes = [
  {
    method: "POST",
    path: "/auth",
    handler: "googleController.auth",
    config: {
      auth: false
    }
  }
];
const routes = {
  "content-api": {
    type: "content-api",
    routes: contentAPIRoutes
  }
};
const DEFAULT_PICTURE_FOLDER_NAME = "profiles";
const fs = require("fs");
const rootDir = process.cwd();
const mime = require("mime-types");
const stream = require("stream");
const promisify = require("util").promisify;
const axios = require("axios");
const googleAuthPluginName = "plugin::strapi-google-auth-with-token";
const googleCredentialEntityService = `${googleAuthPluginName}.google-credential`;
const AUTHENTICATED_ROLE_ID = 1;
const sanitizeUser = async (strapi, user) => {
  const sanitizedUser = await strapi.contentAPI.sanitize.output(
    user,
    strapi.getModel("plugin::users-permissions.user")
  );
  if (Array.isArray(sanitizedUser)) {
    return sanitizedUser[0];
  }
  return sanitizedUser;
};
const attachAlbum = async (strapi, userDocumentId, albumDocumentId) => {
  await strapi.documents("plugin::users-permissions.user").update({
    documentId: userDocumentId,
    data: {
      albums: { connect: [albumDocumentId] }
    }
  });
};
const extractDeviceId = (body) => {
  const { deviceId } = body || {};
  return typeof deviceId === "string" && deviceId.length > 0 ? deviceId : void 0;
};
const googleService = ({ strapi }) => ({
  async getGoogleCredentials() {
    let data = await strapi.entityService?.findMany(googleCredentialEntityService);
    return data;
  },
  async auth(body) {
    if (!body || !body.token) {
      throw new Error("token is required");
    }
    let ticket;
    let credentials = await this.getGoogleCredentials();
    if (!credentials) {
      throw new Error("Google credentials not found");
    }
    try {
      const client = new googleAuthLibrary.OAuth2Client(credentials.client_id);
      ticket = await client.verifyIdToken({
        idToken: body.token,
        audience: [credentials.client_id]
      });
    } catch (e) {
      throw new Error(
        "Error with invalid token or invalid Google client ID please try again later"
      );
    }
    const payload = ticket.getPayload();
    if (!payload) {
      throw new Error("Error connecting to google please try again");
    }
    const { email, given_name, picture, family_name } = payload;
    const username = email.split("@")[0];
    if (!strapi.entityService) {
      throw new Error("Strapi entity service not found");
    }
    const { fullNameField, firstNameField, lastNameField, pictureField, pictureFolderName } = strapi.config.get(googleAuthPluginName);
    let authUser = await strapi.documents("plugin::users-permissions.user").findMany({
      filters: {
        email
      },
      populate: pictureField ? {
        [pictureField]: true
      } : void 0
    });
    if (!authUser || !authUser.length) {
      let userPicture = null;
      if (pictureField && picture && picture.length > 0) {
        try {
          const response = await axios.get(picture, {
            responseType: "stream"
          });
          const contentType = response.headers["content-type"];
          const extension = mime.extension(contentType);
          const fileName = `${username}.${extension}`;
          let filePath = `${rootDir}/public/uploads/${fileName}`;
          const file = fs.createWriteStream(filePath);
          const finished = promisify(stream.finished);
          response.data.pipe(file);
          await finished(file);
          const mimeType = mime.lookup(filePath);
          const profilesFolderName = pictureFolderName || DEFAULT_PICTURE_FOLDER_NAME;
          let profilesFolder = await strapi.query("plugin::upload.folder").findOne({
            where: {
              name: profilesFolderName
            }
          });
          if (!profilesFolder) {
            profilesFolder = await strapi.query("plugin::upload.folder").create({
              data: {
                name: profilesFolderName,
                path: `/${profilesFolderName}`
              }
            });
          }
          userPicture = await strapi.plugins.upload.services.upload.upload({
            data: {
              fileInfo: { name: fileName, folder: profilesFolder.id }
            },
            files: {
              filepath: filePath,
              originalFilename: fileName,
              mimetype: mimeType
            }
          });
          fs.unlinkSync(filePath);
          const addedFields = {
            [fullNameField]: `${given_name} ${family_name}`,
            [firstNameField]: given_name,
            [lastNameField]: family_name,
            [pictureField]: userPicture
          };
          const createdUser = await strapi.documents("plugin::users-permissions.user").create({
            data: {
              email,
              username,
              confirmed: true,
              blocked: false,
              role: AUTHENTICATED_ROLE_ID,
              provider: "google",
              membertype: 1,
              //added membertype field to user
              ...addedFields
            },
            populate: pictureField ? {
              [pictureField]: true
            } : void 0
          });
          authUser = [createdUser];
          const newAlbum = await strapi.documents("api::album.album").create({
            data: {
              description: createdUser.email,
              isPrivate: false
            }
          });
          await attachAlbum(strapi, createdUser.documentId, newAlbum.documentId);
          await strapi.documents("plugin::users-permissions.user").update({
            documentId: createdUser.documentId,
            data: { last_active: /* @__PURE__ */ new Date() }
          });
        } catch (e) {
          console.error(e);
        }
      }
    }
    const sanitizedUser = await sanitizeUser(strapi, authUser);
    const deviceId = extractDeviceId(body);
    const refresh = await strapi.sessionManager("users-permissions").generateRefreshToken(
      String(sanitizedUser.id),
      deviceId,
      { type: "refresh" }
    );
    return {
      jwt: await strapi.plugin("users-permissions").service("jwt").issue({
        id: sanitizedUser.id
      }),
      refreshToken: refresh.token,
      user: sanitizedUser
    };
  }
});
const services = {
  googleService
};
const index = {
  register,
  bootstrap,
  destroy,
  config,
  controllers,
  routes,
  services,
  contentTypes,
  policies,
  middlewares
};
module.exports = index;
