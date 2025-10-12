declare const _default: {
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
export default _default;
