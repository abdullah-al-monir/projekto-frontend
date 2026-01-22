/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_BASE_URL: string;
  readonly VITE_THEME_MODE: 'light' | 'dark';
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}