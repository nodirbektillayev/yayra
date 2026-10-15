import type { Activity, Category, Story } from "@/types/api";
import { create } from "zustand";

interface Resource<T> {
  items: T[];
  loading: boolean;
  loaded: boolean;
  error: string | null;
}

interface DataStore {
  stories: Resource<Story>;
  activities: Resource<Activity>;
  categories: Resource<Category>;

  setLoading: (key: ResourceKey, loading: boolean) => void;
  setError: (key: ResourceKey, error: string | null) => void;
  setItems: <K extends ResourceKey>(key: K, items: DataStore[K]["items"]) => void;
  patchItem: <K extends ResourceKey>(key: K, id: number | string, patch: Partial<DataStore[K]["items"][number]>) => void;
  removeItem: (key: ResourceKey, id: number | string) => void;
  reset: () => void;
}

export type ResourceKey = "stories" | "activities" | "categories";

const emptyResource = <T,>(): Resource<T> => ({
  items: [],
  loading: false,
  loaded: false,
  error: null,
});

const initialState = {
  stories: emptyResource<Story>(),
  activities: emptyResource<Activity>(),
  categories: emptyResource<Category>(),
};

export const useDataStore = create<DataStore>()((set) => ({
  ...initialState,

  setLoading: (key, loading) =>
    set((state) => ({ [key]: { ...state[key], loading } }) as never),

  setError: (key, error) =>
    set((state) => ({ [key]: { ...state[key], error } }) as never),

  setItems: (key, items) =>
    set(
      () =>
        ({
          [key]: { items, loading: false, loaded: true, error: null },
        }) as never,
    ),

  patchItem: (key, id, patch) =>
    set(
      (state) => ({
        [key]: {
          ...state[key],
          items: state[key].items.map((item) =>
            item.id === id ? { ...item, ...patch } : item,
          ),
        },
      }) as Partial<DataStore>,
    ),

  removeItem: (key, id) =>
    set(
      (state) =>
        ({
          [key]: {
            ...state[key],
            items: state[key].items.filter((item) => item.id !== id),
          },
        }) as Partial<DataStore>,
    ),

  reset: () => set({ ...initialState }),
}));