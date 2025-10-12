import type { Core } from '@strapi/strapi';

export const googleServiceName = "googleService";
export const googleAuthPluginName = "strapi-google-auth-with-token";

const googleController = ({ strapi }: { strapi: Core.Strapi }) => ({
  async auth(ctx) {
    try {
      const res = await strapi
        .plugin(googleAuthPluginName)
        .service(googleServiceName)
        .auth(ctx.request.body);

      ctx.body = res;
    } catch (error) {
      console.error(error);
      ctx.badRequest(error)
    }
  },
});

export default googleController;
