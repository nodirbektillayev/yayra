import type { ReactNode } from "react";

interface DataCardProps {
  title?: ReactNode;
  /** O'ng tomonda hisob ("4 ta band") */
  count?: ReactNode;
  extra?: ReactNode;
  children: ReactNode;
  /** Pastdagi izoh ("Qo'shish: natija, tartibni o'zgartiring.") */
  footer?: ReactNode;
  className?: string;
  bodyClassName?: string;
}

export function DataCard({
  title,
  count,
  extra,
  children,
  footer,
  className = "",
  bodyClassName = "p-0",
}: DataCardProps) {
  return (
    <section className={`panel ${className}`}>
      {(title || extra) && (
        <header className="flex items-center justify-between gap-3 px-5 pt-4 pb-3">
          <div className="flex items-center gap-2.5">
            <h2 className="text-[14px] font-semibold text-ink">{title}</h2>
            {count && (
              <span className="text-[12px] text-muted">{count}</span>
            )}
          </div>
          {extra}
        </header>
      )}

      <div className={bodyClassName}>{children}</div>

      {footer && (
        <footer className="border-t border-line-soft px-5 py-3 text-[12px] text-muted">
          {footer}
        </footer>
      )}
    </section>
  );
}

export default DataCard;