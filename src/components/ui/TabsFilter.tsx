import type { ReactNode } from "react";

export interface FilterTab {
  key: string;
  label: string;
  count?: number;
}

interface TabsFilterProps {
  tabs: FilterTab[];
  active: string;
  onChange: (key: string) => void;
  className?: string;
  /** Har bir tab yonidagi element (masalan teg) */
  renderExtra?: (tab: FilterTab) => ReactNode;
}

/** Dizayndagi kabi yumshoq (pill) tablar. */
export function TabsFilter({
  tabs,
  active,
  onChange,
  className = "",
  renderExtra,
}: TabsFilterProps) {
  return (
    <div className={`flex flex-wrap items-center gap-1 ${className}`}>
      {tabs.map((tab) => {
        const isActive = tab.key === active;
        return (
          <button
            key={tab.key}
            type="button"
            onClick={() => onChange(tab.key)}
            className={`cursor-pointer rounded-md px-3 py-1.5 text-[13px] transition ${
              isActive
                ? "bg-brand-soft font-medium text-brand"
                : "text-muted hover:bg-line-soft hover:text-body"
            }`}
          >
            {tab.label}
            {tab.count !== undefined && (
              <span className="ml-1.5 text-[12px] opacity-70">{tab.count}</span>
            )}
            {renderExtra?.(tab)}
          </button>
        );
      })}
    </div>
  );
}

export default TabsFilter;