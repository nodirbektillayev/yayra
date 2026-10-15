interface FormFooterProps {
  onCancel: () => void;
  onSave: () => void;
  onSubmit: () => void;
  isSaving?: boolean;
  isSubmitting?: boolean;
  cancelText?: string;
  saveText?: string;
  submitText?: string;
}

/** Dizayndagi pastki mahkaman panel: Bekor qilish | Saqlash | Tasdiqlash. */
export default function FormFooter({
  onCancel,
  onSave,
  onSubmit,
  isSaving,
  isSubmitting,
  cancelText = "Bekor qilish",
  saveText = "Saqlash",
  submitText = "Tasdiqlash va yuborish",
}: FormFooterProps) {
  return (
    <div className="sticky bottom-0 -mx-5 mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-line bg-panel/95 px-5 py-3 backdrop-blur sm:-mx-7 sm:px-7">
      <button
        type="button"
        onClick={onCancel}
        className="cursor-pointer rounded-field border border-line px-4 py-2 text-[13px] text-body transition hover:bg-line-soft"
      >
        {cancelText}
      </button>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          disabled={isSaving}
          onClick={onSave}
          className="cursor-pointer rounded-field border border-line px-4 py-2 text-[13px] text-body transition hover:bg-line-soft disabled:opacity-60"
        >
          {isSaving ? "Saqlanmoqda…" : saveText}
        </button>

        <button
          type="button"
          disabled={isSubmitting}
          onClick={onSubmit}
          className="cursor-pointer rounded-field bg-brand px-4 py-2 text-[13px] font-medium text-white transition hover:bg-brand-hover disabled:opacity-60"
        >
          {isSubmitting ? "Yuborilmoqda…" : submitText}
        </button>
      </div>
    </div>
  );
}