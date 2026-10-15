/** Ro'yxatlardagi holat. Backend `status` maydonini yuborishni boshlagan
 *  bo'lgach, boshqa qiymatlar ham qo'shilishi mumkin. */
export type StatusKey = "draft" | "review" | "published" | "archived";

/** Sahifadagi filtr tablari uchun kalit */
export type TabKey = "all" | "draft" | "review" | "published";

export interface StatusMeta {
  label: string;
  className: string;
}

const STATUS: Record<StatusKey, StatusMeta> = {
  draft: { label: "Draft", className: "bg-neutral-soft text-neutral" },
  review: { label: "Tekshiruvda", className: "bg-warn-soft text-warn" },
  published: { label: "Chop etilgan", className: "bg-ok-soft text-ok" },
  archived: { label: "Arxiv", className: "bg-neutral-soft text-neutral" },
};

export const STATUS_OPTIONS: { value: StatusKey; label: string }[] = [
  { value: "published", label: "Chop etilgan" },
  { value: "review", label: "Tekshiruvda" },
  { value: "draft", label: "Draft" },
  { value: "archived", label: "Arxiv" },
];

export function statusMeta(status: StatusKey): StatusMeta {
  return STATUS[status] ?? STATUS.draft;
}

/** Ro'yxat sahifalaridagi tablar (dizayn bilan bir xil). */
export const LIST_TABS: { key: TabKey; label: string }[] = [
  { key: "all", label: "Hammasi" },
  { key: "draft", label: "Draft" },
  { key: "review", label: "Tekshiruvda" },
  { key: "published", label: "Chop etilgan" },
];