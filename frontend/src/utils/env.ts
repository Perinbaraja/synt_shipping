function resolveApiBaseUrl(): string {
  // On deployed HTTPS origins, prefer same-origin /api/v1 proxy so HttpOnly
  // refresh cookies stay first-party on iOS Safari and mobile browsers.
  if (typeof window !== 'undefined' && window.location.hostname.endsWith('.vercel.app')) {
    return '/api/v1';
  }
  return import.meta.env.VITE_API_BASE_URL?.trim() || '/api/v1';
}

export const appEnv = {
  apiBaseUrl: resolveApiBaseUrl(),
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
