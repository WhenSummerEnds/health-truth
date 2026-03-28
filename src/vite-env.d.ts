/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_ES_HOST: string;
  readonly VITE_ES_INDEX: string;
  readonly VITE_API_GATEWAY: string;
  readonly VITE_DEFAULT_MODEL: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
