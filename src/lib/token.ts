let accessToken: string | null = null;
let expiresAt: number | null = null;

export function setAccessToken(token: string, expiresInSec: number): void {
  accessToken = token;
  expiresAt = Date.now() + expiresInSec * 1000;
}

export function getAccessToken(): string | null {
  return accessToken;
}

export function clearAccessToken(): void {
  accessToken = null;
  expiresAt = null;
}

export function isTokenExpired(bufferMs = 30_000): boolean {
  return !expiresAt || Date.now() + bufferMs >= expiresAt;
}

export function getTokenExpiresAt(): number | null {
  return expiresAt;
}