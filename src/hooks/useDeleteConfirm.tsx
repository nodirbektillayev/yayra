import ConfirmDeleteDialog, {
  type ConfirmDeleteItem,
} from "@/components/ui/ConfirmDeleteDialog";
import { useNotify } from "@/hooks/useNotify";
import { getErrorMessage } from "@/lib/api";
import { useState } from "react";

interface UseDeleteConfirmOptions {
  /** O'chirish so'rovi (id va ixtiyoriy sabab bo'yicha) */
  remove: (id: number | string, reason?: string) => Promise<unknown>;
  /** Muvaffaqiyatli o'chirilgandan keyin */
  onDeleted?: (id: number | string) => void;
  /** Nima o'chirilayotganini bildiruvchi matn */
  subject?: string;
  /** Element nomi qayerdan olinadi (ixtiyoriy) */
  describe?: (id: number | string) => ConfirmDeleteItem | null;
  successText?: string;
}

/**
 * O'chirish uchun umumiy ogohlantirish oqimi:
 *   const del = useDeleteConfirm({ remove: endpoints..., onDeleted });
 *   del.ask(item);
 *   {del.dialog}
 */
export function useDeleteConfirm({
  remove,
  onDeleted,
  subject,
  describe,
  successText = "Element o‘chirildi",
}: UseDeleteConfirmOptions) {
  const notify = useNotify();
  const [item, setItem] = useState<ConfirmDeleteItem | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const ask = (target: ConfirmDeleteItem | number | string) => {
    if (typeof target === "object") {
      setItem(target);
      return;
    }
    setItem(describe?.(target) ?? { id: target, title: String(target) });
  };

  const close = () => setItem(null);

  const confirm = async (reason: string) => {
    if (!item) return;
    setIsDeleting(true);
    try {
      // Sabab kelganda backend DELETE so'rovi body'siga qo'shiladi
      await remove(item.id, reason);
      onDeleted?.(item.id);
      close();
      notify.success(successText);
    } catch (err) {
      notify.error(getErrorMessage(err));
    } finally {
      setIsDeleting(false);
    }
  };

  return {
    ask,
    close,
    confirm,
    isOpen: item !== null,
    dialog: (
      <ConfirmDeleteDialog
        open={item !== null}
        item={item}
        loading={isDeleting}
        subject={subject}
        onCancel={close}
        onConfirm={confirm}
      />
    ),
  };
}

export default useDeleteConfirm;