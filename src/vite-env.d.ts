/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_OPENAI_API_KEY?: string;
  readonly VITE_OPENAI_MODEL?: string;
  /** Set to 0 or false to keep regex-only stance tags when a key is present. */
  readonly VITE_OPENAI_STANCE?: string;
  /** Netlify/production: same-origin OpenAI via Functions (`netlify.toml`). */
  readonly VITE_DESK_OPENAI_PROXY?: string;
  readonly VITE_DISABLE_DESK_AI?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
