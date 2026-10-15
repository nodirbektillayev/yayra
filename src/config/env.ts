export const env = {
  API_BASE_URL: "https://dummyjson.com/",
  BYPASS_AUTH:
    import.meta.env.DEV && import.meta.env.VITE_BYPASS_AUTH === "true",
  USER_KEY: "yayra_user",
} as const;

export type EnvConfig = typeof env;
