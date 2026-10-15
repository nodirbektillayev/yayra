import type { Lang } from "@/types/api";

export type Nullable<T> = T | null;
export type Optional<T> = T | undefined;

export type SortDirection = "asc" | "desc";

export interface SelectOption<T = string> {
  label: string;
  value: T;
  disabled?: boolean;
}

export interface TableColumn<T> {
  key: string;
  title: string;
  dataIndex?: keyof T;
  width?: number | string;
  align?: "left" | "center" | "right";
  sortable?: boolean;
  render?: (record: T, index: number) => unknown;
}

export interface PageQuery {
  page?: number;
  perPage?: number;
  search?: string;
  sortBy?: string;
  sortDir?: SortDirection;
  lang?: Lang;
  [key: string]: unknown;
}

export interface AsyncState {
  loading: boolean;
  error: string | null;
}

export interface KeyValue {
  label: string;
  value: string | number;
}

export type ThemeMode = "light" | "dark";