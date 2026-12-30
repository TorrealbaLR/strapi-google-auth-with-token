import type { Core } from '@strapi/strapi';
export declare const googleAuthPluginName = "plugin::strapi-google-auth-with-token";
export declare const googleCredentialEntityService = "plugin::strapi-google-auth-with-token.google-credential";
export declare const AUTHENTICATED_ROLE_ID = 1;
export declare const sanitizeUser: (strapi: Core.Strapi, user: any) => Promise<any>;
export declare const attachAlbum: (strapi: Core.Strapi, userDocumentId: string, albumDocumentId: string) => Promise<void>;
declare const _default: ({ strapi }: {
    strapi: Core.Strapi;
}) => {
    getGoogleCredentials(): Promise<({
        id: import("@strapi/types/dist/data").ID;
    } & {
        [key: string]: any;
    }) | ({
        id: import("@strapi/types/dist/data").ID;
    } & {
        [key: string]: any;
    })[]>;
    auth(body: {
        token: string;
        deviceId?: unknown;
    }): Promise<{
        jwt: any;
        refreshToken: any;
        user: any;
    }>;
};
export default _default;
