/**
 * Resolves public asset URLs safely with Vite's BASE_URL
 * so GitHub Pages subpath hosting loads all .glb models and .png cutouts cleanly.
 */
export function assetUrl(path: string): string {
  const base = import.meta.env.BASE_URL || '/';
  return `${base}${path.replace(/^\/+/, '')}`;
}
