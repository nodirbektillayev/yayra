 
export type Lang = "uz" | "ru" | "en";

 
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

/**
 * Login javobi. Backend hozircha:
 *   { token, tokenType, expiresIn, userId }
 * qaytaradi. Boshqa variantlar (user/accessToken) ham qo'llab-quvvatlanadi.
 */
export interface LoginPayload {
  token?: string;
  accessToken?: string;
  tokenType?: string;
  expiresIn?: number;
  userId?: number;
  user?: AuthUser;
}

export interface RefreshPayload {
  token?: string;
  accessToken?: string;
  tokenType?: string;
  expiresIn?: number;
}

 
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
 
export interface Category {
  id: number;
  lang: Lang;
  name: string;
}

 
export interface GenreItem {
  id: number;
  name: string;
  lang: Lang;
}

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

 
export interface MediaItem {
  id: number;
  name: string;
  url: string;
  mimeType?: string;
  size?: number;
  createdAt?: string;
}

 
export type StoryInput = Omit<Story, "author" | "genres" | "translations"> &
  Partial<Pick<Story, "author" | "genres" | "translations">>;

export type ActivityInput = Omit<Activity, "id" | "deleted" | "liked" | "avgRating"> &
  Partial<Pick<Activity, "deleted" | "liked" | "avgRating">>;

export type CategoryInput = Omit<Category, "id"> & Partial<Pick<Category, "id">>;
export type GenreInput = GenreItem;
  
export type AuthorInput = Partial<Omit<Author, "id">>;