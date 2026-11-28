const rawBase = import.meta.env.BASE_URL || "/";
export const BASE = rawBase.endsWith("/") ? rawBase : `${rawBase}/`;

export function withBase(path = ""): string {
  const clean = path.replace(/^\/+/, "");
  return `${BASE}${clean}`;
}
