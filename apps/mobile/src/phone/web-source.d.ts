// What the web app's files use from Vite. `scripts/web-source.js` turns all of it into plain modules.
interface ImportMeta {
  readonly env: Record<string, string | undefined> & { readonly DEV: boolean; readonly MODE: string };
  glob<T = unknown>(pattern: string, options: { eager: true; import: "default"; query?: string }): Record<string, T>;
}
declare module "*.svg" { const address: string; export default address; }
declare module "*.webp" { const address: string; export default address; }
