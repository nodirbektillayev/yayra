import type { ReactNode } from "react";

interface FieldProps {
  label: string;
  hint?: string;
  error?: string;
  required?: boolean;
  /** Yon paneldagi qisqa matn (masalan "Mahsulot nomi") */
  trailing?: ReactNode;
  children: ReactNode;
  className?: string;
}

/** Forma maydoni: label + input + yordamchi/xato matni. */
export default function Field({
  label,
  hint,
  error,
  required,
  trailing,
  children,
  className = "",
}: FieldProps) {
  return (
    <div className={className}>
      <div className="mb-1.5 flex items-center justify-between gap-2">
        <label className="text-[13px] font-medium text-body">
          {label}
          {required && <span className="ml-0.5 text-danger">*</span>}
        </label>
        {trailing && (
          <span className="text-[12px] text-faint">{trailing}</span>
        )}
      </div>

      {children}

      {error ? (
        <p className="mt-1.5 text-[12px] text-danger">{error}</p>
      ) : hint ? (
        <p className="mt-1.5 text-[12px] text-faint">{hint}</p>
      ) : null}
    </div>
  );
}