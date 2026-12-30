declare const _default: {
    googleService: ({ strapi }: {
        strapi: import("@strapi/types/dist/core").Strapi;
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
};
export default _default;
