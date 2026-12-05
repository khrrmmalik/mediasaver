/** Prefix a root-relative path with the Next.js basePath (GitHub Pages in production). */
export function withBasePath(path: string): string {
  const base = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
  if (!path.startsWith("/")) {
    return `${base}/${path}`;
  }
  return base ? `${base}${path}` : path;
}