import { Configuration, LogLevel } from '@azure/msal-browser';

// TODO (DevOps): Replace placeholder values with your Azure AD app registration details.
// See SETUP.md for full instructions on Azure AD app registration.
const AZURE_CLIENT_ID = import.meta.env.VITE_AZURE_CLIENT_ID ?? 'YOUR_CLIENT_ID_HERE';
const AZURE_TENANT_ID = import.meta.env.VITE_AZURE_TENANT_ID ?? 'YOUR_TENANT_ID_HERE';

export const msalConfig: Configuration = {
  auth: {
    clientId: AZURE_CLIENT_ID,
    authority: `https://login.microsoftonline.com/${AZURE_TENANT_ID}`,
    redirectUri: window.location.origin,
    postLogoutRedirectUri: window.location.origin,
  },
  cache: {
    cacheLocation: 'sessionStorage', // sessionStorage only — no portco data in localStorage
    storeAuthStateInCookie: false,
  },
  system: {
    loggerOptions: {
      loggerCallback: (level, message, containsPii) => {
        if (containsPii) return;
        if (import.meta.env.DEV) {
          switch (level) {
            case LogLevel.Error:
              console.error(message);
              break;
            case LogLevel.Warning:
              console.warn(message);
              break;
          }
        }
      },
    },
  },
};

// Scopes for Microsoft 365 SSO — basic profile only in v1.0
export const loginRequest = {
  scopes: ['openid', 'profile', 'email', 'User.Read'],
};

// DEV_BYPASS: set VITE_AUTH_BYPASS=true in .env.local to skip MSAL during local development
// NEVER enable in production
export const DEV_BYPASS_AUTH = import.meta.env.VITE_AUTH_BYPASS === 'true';
