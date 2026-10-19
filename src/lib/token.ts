let accessToken: string | null = null;
let expiresAt: number | null = null;
let scheme = "Bearer";

export function setAccessToken(token: string, expiresInSec: number): void {
  accessToken = token;
  expiresAt = Date.now() + expiresInSec * 1000;
}

export function getAccessToken(): string | null {
  return accessToken;
}

/**
 * Backend "tokenType" maydonini yuboradi ("Bearer", "JWT" va h.k.).
 * Standart bo'lmasa "Bearer" ishlatiladi.
 */
export function setTokenScheme(value?: string): void {
  const next = value?.trim();
  scheme = next || "Bearer";
}

export function getTokenScheme(): string {
  return scheme;
}

/** To'liq `Authorization` sarlavhasi yoki null. */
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