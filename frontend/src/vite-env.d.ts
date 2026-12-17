/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_BASE_URL?: string;
  readonly VITE_DEV_DOMAIN?: string;
  readonly VITE_ANYDESK_URL?: string;
  readonly VITE_GOOGLE_PLAY_URL?: string;
  readonly VITE_APPLE_APP_STORE_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
