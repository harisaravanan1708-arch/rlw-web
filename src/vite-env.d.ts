/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_SUPABASE_URL?: string
  readonly VITE_SUPABASE_ANON_KEY?: string
  /** Optional Draco-compressed seat model that replaces the procedural seat in the 3D studio. */
  readonly VITE_SEAT_GLB_URL?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
