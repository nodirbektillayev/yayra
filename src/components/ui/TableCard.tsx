import { Table, type TableProps } from "antd";
import type { ReactNode } from "react";

interface TableCardProps<T extends object>
  extends Omit<TableProps<T>, "title" | "footer"> {
  /** Yuqoridagi sarlavha + hisob */
  title?: ReactNode;
  count?: ReactNode;
  extra?: ReactNode;
  /** Jadval ostidagi blok (pagination, izoh) */
  footer?: ReactNode;
}

export function TableCard<T extends object>({
  title,
  count,
  extra,
  footer,
  children,
  ...tableProps
}: TableCardProps<T>) {
  return (
    <section className="panel overflow-hidden">
      {(title || extra) && (
        <header className="flex items-center justify-between gap-3 px-5 pt-4 pb-3">
          <div className="flex items-center gap-2.5">
            <h2 className="text-[14px] font-semibold text-ink">{title}</h2>
            {count && <span className="text-[12px] text-muted">{count}</span>}
          </div>
          {extra}
        </header>
      )}

      {children ?? (
        <Table<T>
          size="middle"
          className="yayra-table"
          pagination={false}
          {...tableProps}
        />
      )}

      {footer && (
        <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-line-soft px-5 py-3">
          {footer}
        </footer>
      )}
    </section>
  );
}

export default TableCard;