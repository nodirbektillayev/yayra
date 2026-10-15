import axios, {
  type AxiosInstance,
  type AxiosError,
  type AxiosRequestConfig,
  type InternalAxiosRequestConfig,
} from "axios";
import { env } from "@/config/env";
import { clearAccessToken, getAccessToken, setAccessToken } from "@/lib/token";

declare module "axios" {
  export interface InternalAxiosRequestConfig {
    _retry?: boolean;
  }
}

const AUTH_PATHS = ["/auth/login", "/auth/refresh", "/auth/logout"];

class ApiClient {
  private client: AxiosInstance;

  private refreshClient: AxiosInstance;
  private refreshPromise: Promise<string> | null = null;

  constructor() {
    const base = {
      baseURL: env.API_BASE_URL,
      timeout: 30_000,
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
        if (!originalRequest) return Promise.reject(error);

        const isAuthCall = AUTH_PATHS.some((p) =>
          originalRequest.url?.includes(p),
        );

        if (
          error.response?.status === 401 &&
          !originalRequest._retry &&
          !isAuthCall
        ) {
          originalRequest._retry = true;

          try {
            const newAccessToken = await this.refreshSession();
            originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
            return this.client(originalRequest);
          } catch (refreshError) {
            this.handleAuthFailure();
            return Promise.reject(refreshError);
          }
        }

        return Promise.reject(error);
      },
    );
  }

  refreshSession(): Promise<string> {
    this.refreshPromise ??= this.refreshClient
      .post<{ accessToken: string; expiresIn: number }>("/auth/refresh")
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

  async get<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
    return (await this.client.get<T>(url, config)).data;
  }

  async post<T>(
    url: string,
    data?: unknown,
    config?: AxiosRequestConfig,
  ): Promise<T> {
    return (await this.client.post<T>(url, data, config)).data;
  }

  async put<T>(
    url: string,
    data?: unknown,
    config?: AxiosRequestConfig,
  ): Promise<T> {
    return (await this.client.put<T>(url, data, config)).data;
  }

  async patch<T>(
    url: string,
    data?: unknown,
    config?: AxiosRequestConfig,
  ): Promise<T> {
    return (await this.client.patch<T>(url, data, config)).data;
  }

  async delete<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
    return (await this.client.delete<T>(url, config)).data;
  }

  getClient(): AxiosInstance {
    return this.client;
  }
}

export const api = new ApiClient();
