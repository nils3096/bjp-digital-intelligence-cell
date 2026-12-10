/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_OPENAI_API_KEY?: string;
  readonly VITE_OPENAI_MODEL?: string;
  /** Set to 0 or false to keep regex-only stance tags when a key is present. */
  readonly VITE_OPENAI_STANCE?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
