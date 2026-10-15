/** Backend qo'llab-quvvatlaydigan tillar */
export type Lang = "uz" | "ru" | "en";

/**
 * Ko'p tilli maydonlar backend'da JSON satr sifatida keladi:
 * "{\"en\": \"Adventure\", \"ru\": \"Приключения\", \"uz\": \"Sarguzasht\"}"
 */
export type LocalizedJson = string;
export type LocalizedMap = Partial<Record<Lang, string>> & Record<string, string>;

export interface Paginated<T> {
  data: T[];
  total?: number;
  page?: number;
  perPage?: number;
}

export interface ApiErrorBody {
  message?: string;
  error?: string;
  errors?: Record<string, string[]>;
}

/** Auth */
export interface AuthUser {
  id: number | string;
  name: string;
  email: string;
  role: string;
  avatar?: string;
  username?: string;
  firstName?: string;
  lastName?: string;
  middleName?: string | null;
  phone?: string;
  permissions?: string[];
}

export interface LoginCredentials {
  username: string;
  password: string;
}

export interface LoginPayload {
  user: AuthUser;
  accessToken: string;
  expiresIn: number;
}

export interface RefreshPayload {
  accessToken: string;
  expiresIn: number;
}

/** Stories (hikoyalar) */
export interface Author {
  id: number;
  firstName: string;
  middleName: string | null;
  lastName: string;
}

export interface Genre {
  id: number;
  name: LocalizedJson;
}

export interface Translation {
  lang: Lang;
  title: string;
  content: string;
}

export interface Story {
  id: number;
  title: string;
  readingTime: number;
  minAge: number;
  maxAge: number;
  pictureUrl: string;
  liked: boolean;
  author: Author;
  genres: Genre[];
  translations: Translation[];
}

/** Activities */
export type ActivityType = "INDOOR" | "OUTDOOR";
export type DifficultyLevel = "Easy" | "Medium" | "Hard" | "Oson" | "O'rta" | "Qiyin";

export interface Activity {
  id: number;
  name: string;
  originalName: string;
  content: string;
  pictureUrl: string;
  materials: string[];
  steps: string[];
  type: ActivityType;
  difficultyLevel: DifficultyLevel;
  neededTime: number;
  minAge: number;
  maxAge: number;
  avgRating: number;
  categoryId: number;
  categoryName: LocalizedJson;
  deleted: boolean;
  liked: boolean;
}

/** Categories */
export interface Category {
  id: number;
  lang: Lang;
  name: string;
}

/** Users / Admins */
export interface User {
  id: number;
  firstName: string;
  middleName?: string | null;
  lastName: string;
  email: string;
  phone?: string;
  avatar?: string;
  role?: string;
  status?: "ACTIVE" | "BLOCKED" | string;
  createdAt?: string;
}

export interface Admin extends User {
  permissions?: string[];
}

/** Media library */
export interface MediaItem {
  id: number;
  name: string;
  url: string;
  mimeType?: string;
  size?: number;
  createdAt?: string;
}

/** Yaratish / tahrirlash payloadlari */
export type StoryInput = Omit<Story, "author" | "genres" | "translations"> &
  Partial<Pick<Story, "author" | "genres" | "translations">>;

export type ActivityInput = Omit<Activity, "id" | "deleted" | "liked" | "avgRating"> &
  Partial<Pick<Activity, "deleted" | "liked" | "avgRating">>;

export type CategoryInput = Omit<Category, "id"> & Partial<Pick<Category, "id">>;