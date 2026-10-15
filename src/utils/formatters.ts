import { env } from "@/config/env";
import type { Activity, Lang, LocalizedMap, Translation } from "@/types/api";

const FALLBACK_LANG: Lang = "uz";

export function currentLang(): Lang {
  return (env.DEFAULT_LANG as Lang) || FALLBACK_LANG;
}

/**
 * Backend ko'p tilli maydonlarni JSON satr sifatida qaytaradi:
 * "{\"en\": \"Adventure\", \"uz\": \"Sarguzasht\"}".
 * Bu funksiya uni obyektga aylantiradi. Buzilgan qiymatda "" qaytaradi.
 */
export function parseLocalized(value: unknown): LocalizedMap {
  if (!value) return {};
  if (typeof value === "object") return value as LocalizedMap;
  if (typeof value !== "string") return {};

  try {
    const parsed: unknown = JSON.parse(value);
    if (parsed && typeof parsed === "object") {
      return Object.fromEntries(
        Object.entries(parsed as Record<string, unknown>)
          .filter(([, v]) => typeof v === "string")
          .map(([k, v]) => [k, v as string]),
      );
    }
  } catch {
    // JSON emas — oddiy matn deb qaraymiz
  }
  return {};
}

/** Ko'p tilli qiymatni berilgan tilda oladi (yo'q bo'lsa 1-til, so'ng bo'sh). */
export function localizedName(
  value: unknown,
  lang: Lang = currentLang(),
): string {
  const map = parseLocalized(value);
  return map[lang] ?? map[FALLBACK_LANG] ?? Object.values(map)[0] ?? "";
}

/** "Ism Familiya" ko'rinishida to'liq ism. */
export function formatFullName(
  person:
    | { firstName?: string | null; middleName?: string | null; lastName?: string | null }
    | null
    | undefined,
): string {
  if (!person) return "";
  const parts = [person.firstName, person.middleName, person.lastName].filter(
    (p): p is string => Boolean(p && p.trim()),
  );
  if (parts.length) return parts.join(" ");
  return "";
}

/** "MK" ko'rinishidagi initsiallar. */
export function getInitials(name?: string | null): string {
  if (!name?.trim()) return "?";
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0] ?? "")
    .join("")
    .toUpperCase();
}

/** Maket berilgan tilda sarhi, topilmasa maketdagi birinchi tarjima. */
export function getTranslation(
  translations: Translation[] | undefined,
  lang: Lang = currentLang(),
): Translation | undefined {
  if (!translations?.length) return undefined;
  return (
    translations.find((t) => t.lang === lang) ??
    translations.find((t) => t.lang === FALLBACK_LANG) ??
    translations[0]
  );
}

const MONTHS_UZ = [
  "yanvar",
  "fevral",
  "mart",
  "aprel",
  "may",
  "iyun",
  "iyul",
  "avgust",
  "sentabr",
  "oktabr",
  "noyabr",
  "dekabr",
];

/** "06.10.2026" — jadvallardagi qisqa sana */
export function formatDate(value?: string | null): string {
  const date = value ? new Date(value) : null;
  if (!date || Number.isNaN(date.getTime())) return "—";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${pad(date.getDate())}.${pad(date.getMonth() + 1)}.${date.getFullYear()}`;
}

/** "6-oktabr, 2026" — dashboard sarlavhasi uchun */
export function formatLongDate(value?: string | Date): string {
  const date = value instanceof Date ? value : value ? new Date(value) : null;
  if (!date || Number.isNaN(date.getTime())) return "—";
  return `${date.getDate()}-${MONTHS_UZ[date.getMonth()]}, ${date.getFullYear()}`;
}

export function formatNumber(value: number, digits = 0): string {
  if (!Number.isFinite(value)) return "0";
  return value.toLocaleString("uz-UZ", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
}

/** "O'rta" -> "O‘rta" (apostrof) va boshqa kichik tozalashlar. */
export function normalizeText(value: string): string {
  return value.trim().replace(/'/g, "\u2018");
}

export function truncate(value: string, max = 120): string {
  if (value.length <= max) return value;
  return `${value.slice(0, max).trimEnd()}…`;
}

export function formatBytes(bytes?: number): string {
  if (!bytes || bytes <= 0) return "0 B";
  const units = ["B", "KB", "MB", "GB", "TB"];
  const i = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  return `${parseFloat((bytes / 1024 ** i).toFixed(1))} ${units[i]}`;
}

export function formatAgeRange(activity: Pick<Activity, "minAge" | "maxAge">): string {
  return activity.minAge === activity.maxAge
    ? `${activity.minAge} yosh`
    : `${activity.minAge}–${activity.maxAge} yosh`;
}

/** "25 daqiqa", "1 soat 5 daqiqa" */
export function formatDuration(minutes?: number): string {
  if (!minutes || minutes <= 0) return "—";
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (!h) return `${m} daqiqa`;
  return m ? `${h} soat ${m} daqiqa` : `${h} soat`;
}

/** Faqat bir xil id li elementlarni birlashtiradi va id bo'yicha saralaydi. */
export function uniqueById<T extends { id: number | string }>(items: T[]): T[] {
  const map = new Map<number | string, T>();
  for (const item of items) {
    const existing = map.get(item.id);
    map.set(item.id, existing ? { ...existing, ...item } : item);
  }
  return [...map.values()];
}