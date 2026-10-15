import { statusMeta, type StatusKey } from "@/config/status";

interface StatusTagProps {
  status: StatusKey;
  className?: string;
}

export default function StatusTag({ status, className = "" }: StatusTagProps) {
  const meta = statusMeta(status);

  return (
    <span
      className={`inline-flex shrink-0 items-center rounded-md px-2 py-0.5 text-[12px] font-medium whitespace-nowrap ${meta.className} ${className}`}
    >
      {meta.label}
    </span>
  );
}