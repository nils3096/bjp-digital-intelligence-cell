/** Root-relative URL that respects Vite `base` (required on GitHub project Pages). */
export function siteUrl(path: string): string {
  const base = import.meta.env.BASE_URL;
  const rel = path.startsWith("/") ? path.slice(1) : path;
  return `${base}${rel}`;
}

/** Static file under `public/desk/`. */
export function deskAsset(file: string): string {
  const name = file.replace(/^\/?desk\//, "");
  return siteUrl(`desk/${name}`);
}