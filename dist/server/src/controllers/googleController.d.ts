import type { Core } from '@strapi/strapi';
export declare const googleServiceName = "googleService";
export declare const googleAuthPluginName = "strapi-google-auth-with-token";
declare const googleController: ({ strapi }: {
    strapi: Core.Strapi;
}) => {
    auth(ctx: any): Promise<void>;
};
export default googleController;
