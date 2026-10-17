import type { StatusKey } from "@/config/status";
import type { Activity, Author, Story, User } from "@/types/api";
import { formatFullName, getInitials, localizedName } from "@/utils/formatters";

/**
 * Backend javobini dizayndagi jadval uchun kerakli ko'rinishga o'giradi.
 *
 * DIQQAT: backend hozircha `status`, `createdAt`, `updatedAt` maydonlarini
 * yubormayapti. Quyidagi mantiq vaqtinchalik:
 *   - activity.deleted === true  -> arxiv
 *   - boshqa holatda             -> chop etilgan
 * Backend maydonlarni qo'shgach bu joy o'zgaradi, sahifalar esa tegilmaydi.
 */

export interface StoryRow {
  id: number;
  title: string;
  originalTitle: string;
  image: string | null;
  type: "Hikoya";
  ageRange: string;
  categories: string[];
  authorName: string;
  status: StatusKey;
  date: string | null;
  raw: Story;
}

export interface ActivityRow {
  id: number;
  title: string;
  originalTitle: string;
  image: string | null;
  type: "activity";
  ageRange: string;
  duration: string;
  category: string;
  status: StatusKey;
  date: string | null;
  liked: boolean;
  raw: Activity;
}

function ageRange(min: number, max: number): string {
  return min === max ? `${min} yosh` : `${min}-${max} yosh`;
}

const UNKNOWN_DATE = null;

function pickDate(item: object): string | null {
  const source = item as { updatedAt?: string; createdAt?: string };
  return source.updatedAt ?? source.createdAt ?? UNKNOWN_DATE;
}

export function toStoryRow(story: Story): StoryRow {
  const name =
    story.translations.find((t) => t.lang === "uz")?.title ?? story.title;

  return {
    id: story.id,
    title: name,
    originalTitle: story.title,
    image: story.pictureUrl ?? null,
    type: "Hikoya",
    ageRange: ageRange(story.minAge, story.maxAge),
    categories: (story.genres ?? [])
      .map((genre) => localizedName(genre.name))
      .filter(Boolean),
    authorName: formatFullName(story.author) || "—",
    status: "published",
    date: pickDate(story),
    raw: story,
  };
}

export function toActivityRow(activity: Activity): ActivityRow {
  return {
    id: activity.id,
    title: activity.name,
    originalTitle: activity.originalName,
    image: activity.pictureUrl ?? null,
    type: "activity",
    ageRange: ageRange(activity.minAge, activity.maxAge),
    duration: activity.neededTime ? `${activity.neededTime} daqiqa` : "—",
    category: localizedName(activity.categoryName) || "—",
    status: activity.deleted ? "draft" : "published",
    date: pickDate(activity),
    liked: activity.liked,
    raw: activity,
  };
}

export interface UserRow {
  id: number;
  name: string;
  email: string;
  phone: string;
  avatar: string | null;
  initials: string;
  status: "ACTIVE" | "BLOCKED";
  registeredAt: string | null;
  lastLoginAt: string | null;
  loginCount: number;
  role?: string;
}

export function toUserRow(user: User): UserRow {
  const name =
    user.firstName && user.lastName
      ? [user.firstName, user.lastName].join(" ")
      : (user.email ?? "—");

  return {
    id: user.id,
    name,
    email: user.email ?? "—",
    phone: user.phone ?? "—",
    avatar: user.avatar ?? null,
    initials: user.firstName?.[0] ?? "?".toUpperCase(),
    status: user.status === "BLOCKED" ? "BLOCKED" : "ACTIVE",
    registeredAt: user.createdAt ?? null,
    lastLoginAt: null,
    loginCount: 0,
    role: user.role,
  };
}

/** Bo'sh maydonlarni chetlab o'tib, o'xshash id li elementlarni birlashtiradi. */
export function dedupeById<T extends { id: number }>(items: T[]): T[] {
  const map = new Map<number, T>();
  for (const item of items) {
    const existing = map.get(item.id);
    map.set(item.id, existing ? { ...existing, ...item } : item);
  }
  return [...map.values()];
}

export interface AuthorRow {
  id: number;
  name: string;
  firstName: string;
  middleName: string | null;
  lastName: string;
  initials: string;
  
  storyCount: number;
}

 
export function toAuthorRow(author: Author, storyCount = 0): AuthorRow {
  const firstName = author.firstName ?? "";
  const lastName = author.lastName ?? "";

  return {
    id: author.id,
    name: formatFullName(author) || "—",
    firstName,
    middleName: author.middleName ?? null,
    lastName,
    initials: getInitials(`${firstName} ${lastName}`),
    storyCount,
  };
}
