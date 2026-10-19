export const endpoints = {
  auth: {
    login: "/auth/login",
    logout: "/auth/logout",
    refresh: "/auth/refresh",
    me: "/auth/login",
  },
  stories: {
    list: "/stories",
    detail: (id: number | string) => `/stories/${id}`,
    create: "/stories",
    update: (id: number | string) => `/stories/${id}`,
    remove: (id: number | string) => `/stories/${id}`,
    like: (id: number | string) => `/stories/${id}/like`,
  },
  activities: {
    list: "/activities",
    detail: (id: number | string) => `/activities/${id}`,
    create: "/activities",
    update: (id: number | string) => `/activities/${id}`,
    remove: (id: number | string) => `/activities/${id}`,
    like: (id: number | string) => `/activities/${id}/like`,
  },
  categories: {
    list: "/categories",
    detail: (id: number | string) => `/categories/${id}`,
    create: "/categories",
    update: (id: number | string) => `/categories/${id}`,
    remove: (id: number | string) => `/categories/${id}`,
  },
  genres: {
    list: "/genres",
    detail: (id: number | string) => `/genres/${id}`,
    create: "/genres",
    update: (id: number | string) => `/genres/${id}`,
    remove: (id: number | string) => `/genres/${id}`,
  },
  authors: {
    list: "/authors",
    detail: (id: number | string) => `/authors/${id}`,
    create: "/authors",
    update: (id: number | string) => `/authors/${id}`,
    remove: (id: number | string) => `/authors/${id}`,
  },
  users: {
    list: "/users",
    detail: (id: number | string) => `/users/${id}`,
    create: "/users",
    update: (id: number | string) => `/users/${id}`,
    remove: (id: number | string) => `/users/${id}`,
  },
  admins: {
    list: "/admins",
    detail: (id: number | string) => `/admins/${id}`,
    create: "/admins",
    update: (id: number | string) => `/admins/${id}`,
    remove: (id: number | string) => `/admins/${id}`,
  },
  media: {
    list: "/media",
    upload: "/media",
    remove: (id: number | string) => `/media/${id}`,
  },
} as const;

export const AUTH_PATHS: readonly string[] = Object.values(endpoints.auth);
