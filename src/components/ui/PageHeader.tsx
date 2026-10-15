import type { ReactNode } from "react";

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  /** O'ng tomondagi tugma / link */
  actions?: ReactNode;
  /** Breadcrumb (masalan "← Activities joylashuvi") */
  back?: { label: string; onClick: () => void };
  /** O'ng tomondagi kichik matn (sana, hisob) */
  meta?: ReactNode;
  /** Sarlavha yonidagi teg (masalan "Draft") */
  badge?: ReactNode;
}

export function PageHeader({
  title,
  subtitle,
  actions,
  back,
  meta,
  badge,
}: PageHeaderProps) {
  return (
    <div className="mb-5">
      {back && (
        <button
          type="button"
          onClick={back.onClick}
          className="mb-2 inline-flex cursor-pointer items-center gap-1.5 text-[13px] text-muted transition hover:text-brand"
        >
          <span aria-hidden="true">←</span>
          {back.label}
        </button>
      )}

      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2.5">
            <h1 className="text-[24px] leading-tight font-semibold text-ink">
              {title}
            </h1>
            {badge}
          </div>
          {subtitle && (
            <p className="mt-1 text-[13px] text-muted">
              {subtitle}
              {meta && <span className="ml-2 text-muted">· {meta}</span>}
            </p>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-2">{actions}</div>
      </div>
    </div>
  );
}

export default PageHeader;