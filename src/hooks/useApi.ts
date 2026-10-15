import { api, getErrorMessage } from "@/lib/api";
import type { AxiosRequestConfig } from "axios";
import { useCallback, useEffect, useRef, useState } from "react";

export interface UseApiResult<T> {
  data: T | null;
  isLoading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
  setData: (value: T | null) => void;
}

interface UseApiOptions extends AxiosRequestConfig {
  /** false bo'lsa so'rov yuborilmaydi (masalan, id kelganda) */
  enabled?: boolean;
  /** mount'da avtomatik yuklash (default: true) */
  immediate?: boolean;
}

/**
 * GET so'rovini boshqaradi: loading / error / refetch.
 *
 * const { data, isLoading, error, refetch } = useApi<Story[]>("/stories");
 */
export function useApi<T>(
  url: string | null,
  { enabled = true, immediate = true, ...config }: UseApiOptions = {},
): UseApiResult<T> {
  const [data, setData] = useState<T | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const requestId = useRef(0);
  const mounted = useRef(true);

  const paramsKey = JSON.stringify(config.params ?? null);
  const headersKey = JSON.stringify(config.headers ?? null);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  const load = useCallback(async () => {
    if (!url || !enabled) return;

    const currentId = ++requestId.current;
    setIsLoading(true);
    setError(null);

    try {
      const result = await api.get<T>(url, config);
      if (mounted.current && currentId === requestId.current) {
        setData(result);
      }
    } catch (err) {
      if (mounted.current && currentId === requestId.current) {
        setError(getErrorMessage(err));
      }
    } finally {
      if (mounted.current && currentId === requestId.current) {
        setIsLoading(false);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [url, enabled, paramsKey, headersKey]);

  const loadRef = useRef(load);
  useEffect(() => {
    loadRef.current = load;
  });

  useEffect(() => {
    if (!immediate) return;
    // setTimeout orqali effect tanasidan setState chaqirilmasligini ta'minlaymiz
    const timer = window.setTimeout(() => void loadRef.current());
    return () => window.clearTimeout(timer);
  }, [load, immediate]);

  return {
    data,
    isLoading,
    error,
    refetch: load,
    setData: (value: T | null) => setData(value),
  };
}

export default useApi;