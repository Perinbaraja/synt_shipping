export const appEnv = {
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL?.trim() || '/api/v1',
  devDomain: import.meta.env.VITE_DEV_DOMAIN?.trim() || '',
  anydeskUrl:
    import.meta.env.VITE_ANYDESK_URL?.trim() || 'https://anydesk.com/en/downloads',
  googlePlayUrl:
    import.meta.env.VITE_GOOGLE_PLAY_URL?.trim() ||
    'https://play.google.com/store',
  appleAppStoreUrl:
    import.meta.env.VITE_APPLE_APP_STORE_URL?.trim() ||
    'https://www.apple.com/app-store/',
} as const;
