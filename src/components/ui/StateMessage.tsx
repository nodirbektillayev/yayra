interface StateMessageProps {
  isLoading?: boolean;
  error?: string | null;
  isEmpty?: boolean;
  emptyText?: string;
  onRetry?: () => void;
  children: React.ReactNode;
}

/** Sahifa holatlari: yuklanmoqda / xato / bo'sh. */
export default function StateMessage({
  isLoading,
  error,
  isEmpty,
  emptyText = "Maʼlumot topilmadi",
  onRetry,
  children,
}: StateMessageProps) {
  if (isLoading) {
    return (
      <div className="panel px-5 py-16 text-center text-[13px] text-muted">
        Yuklanmoqda…
      </div>
    );
  }

  if (error) {
    return (
      <div className="panel p-5">
        <p className="text-[14px] font-medium text-ink">
          Maʼlumotni yuklab boʻlmadi
        </p>
        <p className="mt-1 text-[13px] text-muted">{error}</p>
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="mt-3 cursor-pointer rounded-field border border-line px-3 py-1.5 text-[13px] text-body transition hover:bg-line-soft"
          >
            Qayta urinish
          </button>
        )}
      </div>
    );
  }

  if (isEmpty) {
    return (
      <div className="panel px-6 py-16 text-center">
        <p className="text-[14px] font-medium text-ink">{emptyText}</p>
      </div>
    );
  }

  return <>{children}</>;
}