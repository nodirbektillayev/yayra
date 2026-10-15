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

/** Backend xatolarini inson o'qiydigan matnga aylantiradi. */
export function getErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const err = error as AxiosError<unknown>;

    if (!err.response) {
      if (err.code === "ECONNABORTED") return "So'rov vaqti o'tib ketdi";
      return "Serverga ulanib bo'lmadi. Internetni tekshiring.";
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
        firstFieldError ?? body.message ?? body.error ?? `Xatolik (${err.response.status})`
      );
    }

    return `Xatolik (${err.response.status})`;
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
      // Refresh token httpOnly cookie'da saqlanadi
      withCredentials: true,
    };

    this.client = axios.create({
      ...base,
      headers: { "Content-Type": "application/json" },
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

        if (!originalRequest || error.response?.status !== 401) {
          return Promise.reject(error);
        }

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

  /**
   * Refresh token cookie orqali yuboriladi, javobda yangi accessToken keladi.
   * Parallel so'rovlar bitta refresh chaqiruvini kutadi.
   */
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

  post<T>(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<T> {
    return this.client.post<T>(url, data, config).then((r) => r.data);
  }

  put<T>(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<T> {
    return this.client.put<T>(url, data, config).then((r) => r.data);
  }

  patch<T>(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<T> {
    return this.client.patch<T>(url, data, config).then((r) => r.data);
  }

  delete<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
    return this.client.delete<T>(url, config).then((r) => r.data);
  }

  /** Fayl yuklash — Content-Type axios'ning o'ziga qoldiriladi (multipart/form-data) */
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