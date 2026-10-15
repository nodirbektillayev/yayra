import { Modal } from "antd";
import { Trash2, X } from "lucide-react";
import { useState } from "react";
import Thumb from "@/components/ui/Thumb";

export interface ConfirmDeleteItem {
  id: number | string;
  title: string;
  subtitle?: string;
  image?: string | null;
}

interface ConfirmDeleteDialogProps {
  open: boolean;
  item: ConfirmDeleteItem | null;
  onCancel: () => void;
  onConfirm: (reason: string) => void | Promise<unknown>;
  /** Nima o'chirilayotgani ("bu xotira joyidan o'chiriladi") */
  subject?: string;
  loading?: boolean;
}

/**
 * Dizayndagi o'chirish ogohlantirish oynasi:
 * sarlavha + izoh + element previewi + "Ha, o'chirish".
 */
export function ConfirmDeleteDialog({
  open,
  item,
  onCancel,
  onConfirm,
  subject = "Bu ro‘yxatdan o‘chiriladi",
  loading = false,
}: ConfirmDeleteDialogProps) {
  const [reason, setReason] = useState("");

  const handleConfirm = async () => {
    await onConfirm(reason.trim());
    setReason("");
  };

  const handleCancel = () => {
    setReason("");
    onCancel();
  };

  return (
    <Modal
      open={open}
      onCancel={handleCancel}
      footer={null}
      width={420}
      centered
      closable={false}
      styles={{ body: { padding: 0 } }}
    >
      <div className="relative p-6">
        <button
          type="button"
          onClick={handleCancel}
          aria-label="Yopish"
          className="absolute top-4 right-4 cursor-pointer text-faint transition hover:text-ink"
        >
          <X className="size-4" />
        </button>

        <span className="mb-4 flex size-9 items-center justify-center rounded-lg bg-danger-soft text-danger">
          <Trash2 className="size-4" />
        </span>

        <h2 className="text-[16px] font-semibold text-ink">
          Rosdan ham o‘chirilmoqchimisiz?
        </h2>
        <p className="mt-1.5 text-[13px] leading-relaxed text-muted">
          {subject}. Ixtiyoriy: biror sababni yozib qoldiring.
        </p>

        {item && (
          <div className="mt-4 flex items-center gap-3 rounded-lg border border-line bg-canvas p-2.5">
            <Thumb src={item.image} alt={item.title} size="md" />
            <div className="min-w-0">
              <p className="truncate text-[13px] font-medium text-ink">
                {item.title}
              </p>
              {item.subtitle && (
                <p className="truncate text-[12px] text-muted">
                  {item.subtitle}
                </p>
              )}
            </div>
          </div>
        )}

        <textarea
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          rows={2}
          placeholder="Sabab (ixtiyoriy)"
          className="mt-3 w-full resize-none rounded-field border border-line px-3 py-2 text-[13px] text-body outline-none transition placeholder:text-faint focus:border-brand focus:ring-2 focus:ring-brand-soft"
        />

        <div className="mt-5 flex justify-end gap-2">
          <button
            type="button"
            onClick={handleCancel}
            className="cursor-pointer rounded-field border border-line px-4 py-2 text-[13px] text-body transition hover:bg-line-soft"
          >
            Bekor qilish
          </button>
          <button
            type="button"
            disabled={loading}
            onClick={() => void handleConfirm()}
            className="cursor-pointer rounded-field bg-danger px-4 py-2 text-[13px] font-medium text-white transition hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "O‘chirilmoqda…" : "Ha, o‘chirish"}
          </button>
        </div>
      </div>
    </Modal>
  );
}

export default ConfirmDeleteDialog;