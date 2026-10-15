import type {
  InputHTMLAttributes,
  ReactNode,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from "react";
import { ChevronDown } from "lucide-react";

const BASE =
  "w-full rounded-field border border-line bg-panel text-[13px] text-body outline-none transition placeholder:text-faint focus:border-brand focus:ring-2 focus:ring-brand-soft disabled:cursor-not-allowed disabled:bg-line-soft disabled:text-muted";

interface TextInputProps extends InputHTMLAttributes<HTMLInputElement> {
  invalid?: boolean;
}

export function TextInput({
  invalid,
  className = "",
  ...props
}: TextInputProps) {
  return (
    <input
      {...props}
      className={`${BASE} px-3 py-2 ${
        invalid ? "border-danger" : ""
      } ${className}`}
    />
  );
}

interface TextAreaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  invalid?: boolean;
}

export function TextArea({
  invalid,
  className = "",
  rows = 4,
  ...props
}: TextAreaProps) {
  return (
    <textarea
      rows={rows}
      {...props}
      className={`${BASE} resize-y px-3 py-2 leading-relaxed ${
        invalid ? "border-danger" : ""
      } ${className}`}
    />
  );
}

interface SelectInputProps extends SelectHTMLAttributes<HTMLSelectElement> {
  invalid?: boolean;
}

export function SelectInput({
  invalid,
  className = "",
  children,
  ...props
}: SelectInputProps) {
  return (
    <span className="relative block">
      <select
        {...props}
        className={`${BASE} cursor-pointer appearance-none py-2 pr-9 pl-3 ${
          invalid ? "border-danger" : ""
        } ${className}`}
      >
        {children}
      </select>
      <ChevronDown className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-faint" />
    </span>
  );
}

interface RadioOption<T extends string> {
  value: T;
  label: string;
  description?: string;
  icon?: ReactNode;
}

interface RadioCardsProps<T extends string> {
  name: string;
  value: T;
  options: RadioOption<T>[];
  onChange: (value: T) => void;
  columns?: 1 | 2;
}

export function RadioCards<T extends string>({
  name,
  value,
  options,
  onChange,
  columns = 1,
}: RadioCardsProps<T>) {
  return (
    <div
      className={`grid gap-2 ${columns === 2 ? "sm:grid-cols-2" : ""}`}
      role="radiogroup"
    >
      {options.map((option) => {
        const checked = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={checked}
            name={name}
            onClick={() => onChange(option.value)}
            className={`flex cursor-pointer items-center gap-2.5 rounded-field border px-3 py-2 text-left transition ${
              checked
                ? "border-brand bg-brand-soft"
                : "border-line hover:bg-line-soft"
            }`}
          >
            <span
              className={`flex size-4 shrink-0 items-center justify-center rounded-full border ${
                checked ? "border-brand bg-brand" : "border-line"
              }`}
            >
              {checked && <span className="size-1.5 rounded-full bg-white" />}
            </span>
            {option.icon}
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[13px] text-ink">
                {option.label}
              </span>
              {option.description && (
                <span className="block truncate text-[12px] text-muted">
                  {option.description}
                </span>
              )}
            </span>
          </button>
        );
      })}
    </div>
  );
}

interface CheckListProps {
  options: string[];
  value: string[];
  onChange: (value: string[]) => void;
}

export function CheckList({ options, value, onChange }: CheckListProps) {
  const toggle = (item: string) =>
    onChange(
      value.includes(item)
        ? value.filter((v) => v !== item)
        : [...value, item],
    );

  return (
    <div className="flex flex-wrap gap-2">
      {options.map((option) => {
        const checked = value.includes(option);
        return (
          <button
            key={option}
            type="button"
            onClick={() => toggle(option)}
            className={`flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1 text-[13px] transition ${
              checked
                ? "border-brand bg-brand-soft text-brand"
                : "border-line text-body hover:bg-line-soft"
            }`}
          >
            {checked && <span aria-hidden="true">✓</span>}
            {option}
          </button>
        );
      })}
    </div>
  );
}