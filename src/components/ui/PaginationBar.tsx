import { Pagination } from "antd";
import { useEffect, useState } from "react";

interface PaginationBarProps {
  /** Jami elementlar soni */
  total: number;
  /** Joriy filtrlangan ro'yxat uzunligi */
  filtered: number;
  pageSize?: number;
  onChange: (page: number) => void;
  /** Chapda ko'rsatiladigan qo'shimcha matn */
  label?: string;
}

/** Dizayndagi kabi "48 tadan 1–6 ko'rsatilmoqda" + pagination. */
export default function PaginationBar({
  total,
  filtered,
  pageSize = 6,
  onChange,
  label,
}: PaginationBarProps) {
  const [page, setPage] = useState(1);
  const lastFiltered = filtered;
  const lastPage = page;

  // Filtr o'zgarganda birinchi sahifaga qaytish
  useEffect(() => {
    if (lastFiltered === filtered && lastPage === page) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setPage(1);
    onChange(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filtered]);

  const from = filtered === 0 ? 0 : (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, filtered);

  return (
    <>
      <span className="text-[12px] text-muted">
        {label
          ? `${label} · ${filtered} tadan ${from}–${to} ko‘rsatilmoqda`
          : `${filtered} tadan ${from}–${to} ko‘rsatilmoqda`}
        {filtered !== total && ` (jami ${total})`}
      </span>

      {filtered > pageSize && (
        <Pagination
          size="small"
          current={page}
          total={filtered}
          pageSize={pageSize}
          showSizeChanger={false}
          onChange={(next) => {
            setPage(next);
            onChange(next);
          }}
        />
      )}
    </>
  );
}