const rawBaseUrl = import.meta.env.VITE_API_URL?.trim() ?? "";
const useProxy = import.meta.env.DEV && import.meta.env.VITE_USE_PROXY === "true";

/** Proxy rejimida faqat yo'l qismi qoladi (masalan /api) */
const proxyPath = useProxy
  ? safeUrl(rawBaseUrl).pathname.replace(/\/+$/, "")
  : "";

function safeUrl(value: string): URL {
  try {
    return new URL(value);
  } catch {
    return new URL("http://localhost");
  }
}

export const env = {
  /**
   * Backend bosh manzili. Masalan: http://localhost:8080/api
   * Dev muhitida VITE_USE_PROXY=true bo'lsa faqat yo'l qismi saqlanadi va
   * so'rovlar Vite server proksi orqali yuboriladi (CORS muammosi bo'lmaydi).
   */
  API_BASE_URL: useProxy ? proxyPath : rawBaseUrl.replace(/\/+$/, ""),
  /** Dev server orqali backendga proksi ishlatilmoqda */
  USE_API_PROXY: useProxy,
  BYPASS_AUTH:
    import.meta.env.DEV && import.meta.env.VITE_BYPASS_AUTH === "true",
  API_TIMEOUT: Number(import.meta.env.VITE_API_TIMEOUT ?? 30_000),
  DEFAULT_LANG: (import.meta.env.VITE_DEFAULT_LANG ?? "uz") as string,
} as const;

export type EnvConfig = typeof env;