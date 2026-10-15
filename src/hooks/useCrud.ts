import { api, getErrorMessage } from "@/lib/api";
import { useCallback, useEffect, useRef, useState } from "react";

export interface CrudEndpoints<T extends { id: number | string }> {
  list: string | null;
  create?: string;
  update?: (id: T["id"]) => string;
  remove?: (id: T["id"]) => string;
}

interface UseCrudOptions<T extends { id: number | string }> {
  endpoints: CrudEndpoints<T>;
  params?: Record<string, unknown>;
  /** Server javobidan ro'yxatni ajratib olish (masalan (r) => r.items) */
  select?: (response: unknown) => T[];
  onSuccess?: () => void;
  /** mount'da avtomatik yuklash (default: true) */
  immediate?: boolean;
}

export interface UseCrudResult<T extends { id: number | string }, TCreate = Partial<T>> {
  items: T[];
  setItems: React.Dispatch<React.SetStateAction<T[]>>;
  isLoading: boolean;
  isMutating: boolean;
  error: string | null;
  fetchAll: () => Promise<void>;
  create: (payload: TCreate) => Promise<T | null>;
  update: (id: T["id"], payload: Partial<T>) => Promise<T | null>;
  remove: (id: T["id"]) => Promise<boolean>;
}

/**
 * To'liq CRUD operatsiyalari (list/create/update/delete).
 * Optimistik yangilash va xatolarni o'zbek tilida ko'rsatadi.
 */
export function useCrud<T extends { id: number | string }, TCreate = Partial<T>>({
  endpoints,
  params,
  select,
  onSuccess,
  immediate = true,
}: UseCrudOptions<T>): UseCrudResult<T, TCreate> {
  const [items, setItems] = useState<T[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isMutating, setIsMutating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const paramsKey = JSON.stringify(params ?? null);
  const { list, create: createUrl, update: updateUrl, remove: removeUrl } =
    endpoints;

  const fetchAll = useCallback(async () => {
    if (!list) return;
    setIsLoading(true);
    setError(null);
    try {
      const response = await api.get<unknown>(list, {
        params: params
          ? (JSON.parse(paramsKey) as Record<string, unknown>)
          : undefined,
      });
      const result = Array.isArray(response)
        ? (response as T[])
        : select
          ? select(response)
          : ((response as { data?: T[] })?.data ?? []);
      setItems(result);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setIsLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [list, paramsKey, select]);

  const fetchRef = useRef(fetchAll);
  useEffect(() => {
    fetchRef.current = fetchAll;
  });

  useEffect(() => {
    if (!immediate || !list) return;
    // setTimeout orqali effect tanasidan setState chaqirilmasligini ta'minlaymiz
    const timer = window.setTimeout(() => void fetchRef.current());
    return () => window.clearTimeout(timer);
  }, [fetchAll, immediate, list]);

  const create = useCallback(
    async (payload: TCreate) => {
      if (!createUrl) return null;
      setIsMutating(true);
      setError(null);
      try {
        const created = await api.post<T>(createUrl, payload);
        setItems((prev) => (created?.id ? [...prev, created] : prev));
        onSuccess?.();
        return created;
      } catch (err) {
        setError(getErrorMessage(err));
        return null;
      } finally {
        setIsMutating(false);
      }
    },
    [createUrl, onSuccess],
  );

  const update = useCallback(
    async (id: T["id"], payload: Partial<T>) => {
      if (!updateUrl) return null;
      setIsMutating(true);
      setError(null);
      try {
        const updated = await api.put<T>(updateUrl(id), payload);
        setItems((prev) =>
          prev.map((item) =>
            item.id === id ? { ...item, ...updated } : item,
          ),
        );
        onSuccess?.();
        return updated;
      } catch (err) {
        setError(getErrorMessage(err));
        return null;
      } finally {
        setIsMutating(false);
      }
    },
    [updateUrl, onSuccess],
  );

  const remove = useCallback(
    async (id: T["id"]) => {
      if (!removeUrl) return false;
      setIsMutating(true);
      setError(null);
      try {
        await api.delete(removeUrl(id));
        setItems((prev) => prev.filter((item) => item.id !== id));
        onSuccess?.();
        return true;
      } catch (err) {
        setError(getErrorMessage(err));
        return false;
      } finally {
        setIsMutating(false);
      }
    },
    [removeUrl, onSuccess],
  );

  return {
    items,
    setItems,
    isLoading,
    isMutating,
    error,
    fetchAll,
    create,
    update,
    remove,
  };
}

export default useCrud;