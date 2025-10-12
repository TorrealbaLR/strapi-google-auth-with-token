<p align="center">
  <img src="https://github.com/kirwako/strapi-google-auth-with-token/blob/main/screenshots/logo.svg" alt="strapi media prefix plugin Logo">
</p>


# 🛡️ Google One Tap Auth in Strapi

Google auth with token helps you to easily create google authentication available for your users using Sign In With Google button.
It uses the official google-auth-library library to execute the actions and verify the token. You can get it working in seconds 🫰.

> **Google make one Tap authentication for smooth authentication by only one click, no need for redirection url**

![Google one Tap Example](https://github.com/kirwako/strapi-google-auth-with-token/blob/main/screenshots/google-auth-one-tap.png)

# Features
-   Official GoogleAPIs integration
-   One Tap support using idToken [One Tap](https://developers.google.com/identity/gsi/web/guides/features)
-   Using strapi default user-permission collection
-   JWT Authentication
-   Sanitized response
-   Highly secure
-   Save user first and last name of the user in strapi user entity
-   Save user gmail profile picture of the user in strapi user entity

# ⚙️ Installation in Strapi app

1. Install the plugin using npm or yarn

```bash
npm install strapi-google-auth-with-token
# or
yarn add strapi-google-auth-with-token
```

2. Add the following lines of code in the file: config/plugins.js or config/plugins.ts

```js
module.exports = {
	'strapi-google-auth-with-token': {
		enabled: true,
		fullNameField: 'fullName', // (Optional) This is the attribute name in strapi user entity where you will save the user fullname 
		firstNameField: 'firstName', // (Optional) This is the attribute name in strapi user entity where you will save the user first name
		lastNameField: 'lastName',  // (Optional) This is the attribute name in strapi user entity where you will save the user last name
		pictureField: 'profileImage', // (Optional) This is the attribute name in strapi user entity where you will save the user gmail picture
    // PS: You can use only some of them or no one of them
    // BTW: You need to create this attributes in user strapi entity if you provide them in this config
	},
};

// or in typescript for config/plugins.ts
export default () => ({
  "strapi-google-auth-with-token": {
    enabled: true,
    fullNameField: 'fullName', // (Optional) This is the attribute name in strapi user entity where you will save the user fullname 
		firstNameField: 'firstName', // (Optional) This is the attribute name in strapi user entity where you will save the user first name
		lastNameField: 'lastName',  // (Optional) This is the attribute name in strapi user entity where you will save the user last name
		pictureField: 'profileImage', // (Optional) This is the attribute name in strapi user entity where you will save the user gmail picture
    // PS: You can use only some of them or no one of them
    // BTW: You need to create this attributes in user strapi entity if you provide them in this config
  },
});

```

# 🔑 Configuration (Get Google Client Id)

1. Create a google project from the [Google Cloud Console](https://console.cloud.google.com/projectcreate?previousPage=%2Fcloud-resource-manager%3Fproject%3D%26folder%3D%26organizationId%3D).
2. Create OAuth Consent Screen (Nav Menu -> APIs & Services -> [OAuth consent screen](https://console.cloud.google.com/apis/credentials/consent)).
3. Go to [Credentials](https://console.cloud.google.com/apis/credentials), click create credentials -> OAuth Client ID
4. Put the CLIENT_ID in the [Strapi Content Management page > Google Credential](http://localhost:1337/admin/content-manager/single-types/plugin::strapi-google-auth-with-token.google-credential), and save it.

![How to add google client id](https://github.com/kirwako/strapi-google-auth-with-token/blob/main/screenshots/add-google-client-id.png)

# ❓ How to use

### Get User jwt token and user data

```js
    {
        method: 'POST',
        path: 'STRAPI_BACKEND_URL/strapi-google-auth-with-token/auth', // like: http://localhost:1337/strapi-google-auth-with-token/auth
        data: {
            token: idToken // get the token from the google sign-in button
        }
    }
```

# 🐞 Report Bugs/Issues
Any bugs/issues you may face can be submitted as issues in the Github repo.

# 🎗️ Support
### I am very Happy 😀 about every coffee!

<a href="https://bit.ly/media-prefix-strapi-plugin" target="_blank"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" alt="Buy Me A Coffee" height="41" width="174"></a>
