declare const _default: {
    register: ({ strapi }: {
        strapi: import("@strapi/types/dist/core").Strapi;
    }) => void;
    bootstrap: ({ strapi }: {
        strapi: import("@strapi/types/dist/core").Strapi;
    }) => void;
    destroy: ({ strapi }: {
        strapi: import("@strapi/types/dist/core").Strapi;
    }) => void;
    config: {
        default: {};
        validator(): void;
    };
    controllers: {
        googleController: ({ strapi }: {
            strapi: import("@strapi/types/dist/core").Strapi;
        }) => {
            auth(ctx: any): Promise<void>;
        };
    };
    routes: {
        'content-api': {
            type: string;
            routes: {
                method: string;
                path: string;
                handler: string;
                config: {
                    auth: boolean;
                };
            }[];
        };
    };
    services: {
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
    contentTypes: {
        "google-credential": {
            schema: {
                kind: string;
                collectionName: string;
                info: {
                    singularName: string;
                    pluralName: string;
                    displayName: string;
                    description: string;
                };
                options: {
                    draftAndPublish: boolean;
                };
                pluginOptions: {};
                attributes: {
                    client_id: {
                        type: string;
                        required: boolean;
                        unique: boolean;
                    };
                };
            };
        };
    };
    policies: {};
    middlewares: {};
};
export default _default;
