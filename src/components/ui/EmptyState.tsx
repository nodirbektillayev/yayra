import type { LucideIcon } from "lucide-react";
import type { ButtonProps } from "antd";
import { Button } from "antd";

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description?: string;
  action?: { label: string; onClick: () => void; icon?: ButtonProps["icon"] };
  className?: string;
}

/** Ro'yxat bo'lganda ko'rsatiladigan bo'sh holat (dizayndagi kabi). */
export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  className = "",
}: EmptyStateProps) {
  return (
    <div
      className={`flex flex-col items-center justify-center px-6 py-16 text-center ${className}`}
    >
      <span className="mb-4 flex size-12 items-center justify-center rounded-xl bg-brand-soft text-brand">
        <Icon className="size-5" />
      </span>

      <p className="text-[15px] font-semibold text-ink">{title}</p>

      {description && (
        <p className="mx-auto mt-1.5 max-w-sm text-[13px] leading-relaxed text-muted">
          {description}
        </p>
      )}

      {action && (
        <Button
          type="primary"
          className="mt-5"
          icon={action.icon}
          onClick={action.onClick}
        >
          {action.label}
        </Button>
      )}
    </div>
  );
}

export default EmptyState;