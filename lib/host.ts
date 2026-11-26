export function hostOf(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

/** Compare two URLs ignoring a trailing slash and case. */
export function sameUrl(a: string, b: string): boolean {
  const n = (u: string) => u.replace(/\/+$/, "").toLowerCase();
  return n(a) === n(b);
}
