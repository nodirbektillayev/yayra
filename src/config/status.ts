export type StatusKey = "DRAFT" | "REVIEW" | "PUBLISHED" | "ARCHIVED";

export type TabKey = "all" | "DRAFT" | "REVIEW" | "PUBLISHED";

export interface StatusMeta {
  label: string;
  className: string;
}

const STATUS: Record<StatusKey, StatusMeta> = {
  DRAFT: { label: "Draft", className: "bg-neutral-soft text-neutral" },
  REVIEW: { label: "Tekshiruvda", className: "bg-warn-soft text-warn" },
  PUBLISHED: { label: "Chop etilgan", className: "bg-ok-soft text-ok" },
  ARCHIVED: { label: "Arxiv", className: "bg-neutral-soft text-neutral" },
};

export const STATUS_OPTIONS: { value: StatusKey; label: string }[] = [
  { value: "PUBLISHED", label: "Chop etilgan" },
  { value: "REVIEW", label: "Tekshiruvda" },
  { value: "DRAFT", label: "Draft" },
  { value: "ARCHIVED", label: "Arxiv" },
];

export function statusMeta(status: StatusKey): StatusMeta {
  return STATUS[status] ?? STATUS.DRAFT;
}

/** Backend status qiymatini ichki kalitga o'tkazadi. */
export function toStatusKey(value?: string | null): StatusKey {
  const key = (value ?? "").trim().toUpperCase();

  if (key.includes("PUBLISH")) return "PUBLISHED";
  if (key.includes("REVIEW") || key.includes("PENDING") || key.includes("TEKSHIR"))
    return "REVIEW";
  if (
    key.includes("ARCHIV") ||
    key.includes("DELETE") ||
    key.includes("O‘CHI") ||
    key.includes("O'CHI")
  )
    return "ARCHIVED";

  return "DRAFT";
}

export const LIST_TABS: { key: TabKey; label: string }[] = [
  { key: "all", label: "Hammasi" },
  { key: "DRAFT", label: "Draft" },
  { key: "REVIEW", label: "Tekshiruvda" },
  { key: "PUBLISHED", label: "Chop etilgan" },
];
