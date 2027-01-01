declare module '*.css';
declare module '*.scss';
declare const __LEAF_MOBILE_DOCS_URL__: string;

interface ImportMeta {
  readonly env: { readonly SSG_MD: boolean };
}
