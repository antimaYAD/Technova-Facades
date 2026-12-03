/// <reference types="vite/client" />
interface ImportMetaEnv {
  readonly VITE_PORTAL_URL?: string;
  readonly VITE_API_BASE?: string;
  readonly VITE_WHATSAPP_NUMBER?: string;
  readonly VITE_SPEC_SOURCE?: "local" | "remote";
}
interface ImportMeta { readonly env: ImportMetaEnv }
