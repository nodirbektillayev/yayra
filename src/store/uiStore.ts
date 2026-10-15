import type { Lang } from "@/types/api";
import type { ThemeMode } from "@/types/common";
import { storage } from "@/utils/storage";
import { create } from "zustand";

interface UiState {
  lang: Lang;
  theme: ThemeMode;
  sidebarCollapsed: boolean;
  setLang: (lang: Lang) => void;
  setTheme: (theme: ThemeMode) => void;
  toggleSidebar: () => void;
  setSidebarCollapsed: (collapsed: boolean) => void;
}

const LANG_KEY = "yayra_lang";
const THEME_KEY = "yayra_theme";
const SIDEBAR_KEY = "yayra_sidebar_collapsed";

export const useUiStore = create<UiState>()((set) => ({
  lang: (storage.get(LANG_KEY) as Lang) ?? "uz",
  theme: (storage.get(THEME_KEY) as ThemeMode) ?? "light",
  sidebarCollapsed: storage.get(SIDEBAR_KEY) === "true",

  setLang: (lang) => {
    storage.set(LANG_KEY, lang);
    set({ lang });
  },

  setTheme: (theme) => {
    storage.set(THEME_KEY, theme);
    set({ theme });
  },

  toggleSidebar: () =>
    set((state) => {
      const sidebarCollapsed = !state.sidebarCollapsed;
      storage.set(SIDEBAR_KEY, String(sidebarCollapsed));
      return { sidebarCollapsed };
    }),

  setSidebarCollapsed: (sidebarCollapsed) => {
    storage.set(SIDEBAR_KEY, String(sidebarCollapsed));
    set({ sidebarCollapsed });
  },
}));