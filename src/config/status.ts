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

export const LIST_TABS: { key: TabKey; label: string }[] = [
  { key: "all", label: "Hammasi" },
  { key: "DRAFT", label: "Draft" },
  { key: "REVIEW", label: "Tekshiruvda" },
  { key: "PUBLISHED", label: "Chop etilgan" },
];
