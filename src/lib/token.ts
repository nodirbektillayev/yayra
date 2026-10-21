import { storage } from "@/utils/storage";

const TOKEN_KEY = "auth:access_token";
const EXPIRES_KEY = "auth:expires_at";
const SCHEME_KEY = "auth:token_scheme";

export interface JwtPayload {
  sub?: string;
  username?: string;
  email?: string;
  role?: string;
  roles?: string[] | string;
  authorities?: string[] | { authority: string }[] | string;
  userId?: number | string;
  id?: number | string;
  name?: string;
  exp?: number;
  iat?: number;
  [key: string]: unknown;
}

export function parseJwt(token: string): JwtPayload | null {
  try {
    const parts = token.split(".");
    if (parts.length < 2) return null;
    const base64Url = parts[1];
    const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split("")
        .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
        .join(""),
    );
    return JSON.parse(jsonPayload) as JwtPayload;
  } catch {
    return null;
  }
}

storage.remove(TOKEN_KEY);
storage.remove(EXPIRES_KEY);
storage.remove(SCHEME_KEY);

let accessToken: string | null = null;
let expiresAt: number | null = null;
let scheme = "Bearer";

export function setAccessToken(token: string, expiresInSec: number): void {
  accessToken = token;
  const jwt = parseJwt(token);

  if (jwt?.exp) {
    expiresAt = jwt.exp * 1000;
  } else {
    expiresAt = Date.now() + expiresInSec * 1000;
  }
}

export function getAccessToken(): string | null {
  return accessToken;
}

export function setTokenScheme(value?: string): void {
  const next = value?.trim();
  scheme = next || "Bearer";
}

export function getTokenScheme(): string {
  return scheme;
}

export function getAuthorizationHeader(): string | null {
  return accessToken ? `${scheme} ${accessToken}` : null;
}

export function clearAccessToken(): void {
  accessToken = null;
  expiresAt = null;
  scheme = "Bearer";
}

export function isTokenExpired(bufferMs = 30_000): boolean {
  return !expiresAt || Date.now() + bufferMs >= expiresAt;
}

export function getTokenExpiresAt(): number | null {
  return expiresAt;
}
