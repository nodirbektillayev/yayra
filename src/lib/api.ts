import { env } from "@/config/env";
import { AUTH_PATHS, endpoints } from "@/config/endpoints";
import { clearAccessToken, getAccessToken, setAccessToken } from "@/lib/token";
import type { RefreshPayload } from "@/types/api";
import axios, {
  type AxiosError,
  type AxiosInstance,
  type AxiosProgressEvent,
  type AxiosRequestConfig,
  type InternalAxiosRequestConfig,
} from "axios";

declare module "axios" {
  export interface InternalAxiosRequestConfig {
    _retry?: boolean;
  }
}

export function getErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const err = error as AxiosError<unknown>;

    if (!err.response) {
      if (err.code === "ECONNABORTED") return "So'rov vaqti o'tib ketdi";
      return "Serverga ulanib bo'lmadi. Internetni tekshiring.";
    }

    const status = err.response.status;

    if (status === 401) {
      return "Sessiya tugagan. Qayta kiring.";
    }

    if (status === 403) {
      return "Ruxsat yo‘q. Foydalanuvchi huquqlarini tekshiring.";
    }

    // 502/503/504 — backend ishlamayapti yoki proxi ulanmadi
    if (status === 502 || status === 503 || status === 504) {
      return "Backend server javob bermayapti. VITE_API_URL manzilini tekshiring.";
    }

    const data: unknown = err.response.data;

    if (typeof data === "string" && data.trim()) return data;

    if (data && typeof data === "object") {
      const body = data as {
        message?: string;
        error?: string;
        errors?: Record<string, string[]>;
      };
      const firstFieldError = body.errors
        ? Object.values(body.errors).flat().find(Boolean)
        : undefined;
      return (
        firstFieldError ?? body.message ?? body.error ?? `Xatolik (${status})`
      );
    }

    return `Xatolik (${status})`;
  }

  if (error instanceof Error) return error.message;
  return "Noma'lum xatolik yuz berdi";
}

class ApiClient {
  private client: AxiosInstance;
  private refreshClient: AxiosInstance;
  private refreshPromise: Promise<string> | null = null;

  constructor() {
    const base: AxiosRequestConfig = {
      baseURL: env.API_BASE_URL || undefined,
      timeout: env.API_TIMEOUT,

      withCredentials: true,
    };

    this.client = axios.create({
      ...base,
      headers: {
        "Content-Type": "application/json",
        // Cookie-sessiya + CSRF himoyasi (Spring Security, Laravel va h.k.)
        // uchun majburiy sarlavha
        "X-Requested-With": "XMLHttpRequest",
      },
    });

    this.refreshClient = axios.create({
      ...base,
      headers: { "X-Requested-With": "XMLHttpRequest" },
    });

    this.setupInterceptors();
  }

  private setupInterceptors(): void {
    this.client.interceptors.request.use(
      (config: InternalAxiosRequestConfig) => {
        const token = getAccessToken();
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
    );

    this.client.interceptors.response.use(
      (response) => response,
      async (error: AxiosError) => {
        const originalRequest = error.config as
          | InternalAxiosRequestConfig
          | undefined;

        if (!originalRequest) return Promise.reject(error);

        // Ko'p backend token muammosi uchun 401 emas, 403 qaytaradi —
        // ikkalasida ham sessiyani yangilab, so'rovni qayta yuboramiz.
        const status = error.response?.status;
        if (status !== 401 && status !== 403) return Promise.reject(error);

        const isAuthCall = AUTH_PATHS.some((path) =>
          originalRequest.url?.includes(path),
        );

        if (originalRequest._retry || isAuthCall) {
          return Promise.reject(error);
        }

        originalRequest._retry = true;

        try {
          const newAccessToken = await this.refreshSession();
          originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
          return this.client(originalRequest);
        } catch (refreshError) {
          this.handleAuthFailure();
          return Promise.reject(refreshError);
        }
      },
    );
  }

  refreshSession(): Promise<string> {
    this.refreshPromise ??= this.refreshClient
      .post<RefreshPayload>(endpoints.auth.refresh)
      .then(({ data }) => {
        setAccessToken(data.accessToken, data.expiresIn);
        return data.accessToken;
      })
      .finally(() => {
        this.refreshPromise = null;
      });

    return this.refreshPromise;
  }

  private handleAuthFailure(): void {
    clearAccessToken();
    window.dispatchEvent(new CustomEvent("auth:logout"));
  }

  get<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
    return this.client.get<T>(url, config).then((r) => r.data);
  }

  post<T>(
    url: string,
    data?: unknown,
    config?: AxiosRequestConfig,
  ): Promise<T> {
    return this.client.post<T>(url, data, config).then((r) => r.data);
  }

  put<T>(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<T> {
    return this.client.put<T>(url, data, config).then((r) => r.data);
  }

  patch<T>(
    url: string,
    data?: unknown,
    config?: AxiosRequestConfig,
  ): Promise<T> {
    return this.client.patch<T>(url, data, config).then((r) => r.data);
  }

  delete<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
    return this.client.delete<T>(url, config).then((r) => r.data);
  }

  upload<T>(
    url: string,
    file: File | Blob,
    fieldName = "file",
    config?: AxiosRequestConfig,
  ): Promise<T> {
    const form = new FormData();
    form.append(fieldName, file);

    return this.client
      .post<T>(url, form, {
        ...config,
        headers: { ...config?.headers, "Content-Type": "multipart/form-data" },
        onUploadProgress: (event: AxiosProgressEvent) =>
          config?.onUploadProgress?.(event),
      })
      .then((r) => r.data);
  }

  getClient(): AxiosInstance {
    return this.client;
  }
}

export const api = new ApiClient();
export default api;
