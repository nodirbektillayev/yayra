import EmptyState from "@/components/ui/EmptyState";
import PageHeader from "@/components/ui/PageHeader";
import PaginationBar from "@/components/ui/PaginationBar";
import TableCard from "@/components/ui/TableCard";
import { endpoints } from "@/config/endpoints";
import { useApi } from "@/hooks/useApi";
import { Info, Search, UserPlus, UsersRound } from "lucide-react";
import { useMemo, useState } from "react";
import type { TableProps } from "antd";
import type { User } from "@/types/api";
import { formatDate } from "@/utils/formatters";
import { toUserRow, type UserRow } from "@/utils/presenters";

const PAGE_SIZE = 7;

const UsersPage = () => {
  const { data, isLoading, error, refetch } = useApi<User[]>(
    endpoints.users.list,
  );
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const rows = useMemo(() => (data ?? []).map(toUserRow), [data]);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return rows;
    return rows.filter((row) =>
      `${row.name} ${row.email} ${row.phone}`.toLowerCase().includes(query),
    );
  }, [rows, search]);

  const paged = useMemo(
    () => filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE),
    [filtered, page],
  );

  const columns: TableProps<UserRow>["columns"] = [
    {
      title: "Ism",
      dataIndex: "name",
      render: (name: string, row) => (
        <div className="flex items-center gap-3">
          <span className="flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-tile-blue text-[11px] font-semibold text-brand">
            {row.avatar ? (
              <img src={row.avatar} alt="" className="size-full object-cover" />
            ) : (
              name.slice(0, 1).toUpperCase()
            )}
          </span>
          <div className="min-w-0">
            <p className="truncate text-[13px] font-medium text-ink">{name}</p>
            <p className="truncate text-[12px] text-muted">{row.email}</p>
          </div>
        </div>
      ),
    },
    {
      title: "Telefon",
      dataIndex: "phone",
      responsive: ["md"],
      width: 150,
      render: (phone: string) => <span className="text-[13px]">{phone}</span>,
    },
    {
      title: "Ro‘yxatdan o‘tgan",
      dataIndex: "registeredAt",
      responsive: ["lg"],
      width: 170,
      render: (date: string | null) => (
        <span className="text-[12px] text-muted">
          {date ? formatDate(date) : "—"}
        </span>
      ),
    },
    {
      title: "Oxirgi kirish",
      dataIndex: "lastLoginAt",
      responsive: ["xl"],
      width: 170,
      render: (date: string | null) => (
        <span className="text-[12px] text-muted">
          {date ? formatDate(date) : "—"}
        </span>
      ),
    },
    {
      title: "Balon kirish",
      dataIndex: "loginCount",
      align: "center",
      responsive: ["xl"],
      width: 110,
      render: (count: number) => (
        <span className="text-[13px] text-body">{count || "—"}</span>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Foydalanuvchilar"
        subtitle="YAYRA ilovasida ro‘yxatdan o‘tgan foydalanuvchilar."
        meta={`Jami ${rows.length} ta foydalanuvchi`}
        actions={
          <button
            type="button"
            className="flex cursor-pointer items-center gap-1.5 rounded-field border border-line bg-panel px-3.5 py-2 text-[13px] text-body transition hover:bg-line-soft"
          >
            <UserPlus className="size-4" />
            Ro‘yxatdan o‘tkazish
          </button>
        }
      />

      <div className="mb-4 flex flex-wrap items-center gap-3">
        <label className="relative block w-full max-w-64">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-faint" />
          <input
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Qidirish"
            className="w-full rounded-field border border-line bg-panel py-2 pr-3 pl-9 text-[13px] text-body outline-none transition placeholder:text-faint focus:border-brand focus:ring-2 focus:ring-brand-soft"
          />
        </label>

        <p className="flex items-center gap-2 rounded-field bg-brand-soft px-3 py-2 text-[12px] text-brand">
          <Info className="size-3.5 shrink-0" />
          Ro‘yxatdan o‘tkazishlar haqida o‘rganing
        </p>
      </div>

      {isLoading ? (
        <TableCard<UserRow> loading />
      ) : error ? (
        <div className="panel p-5">
          <p className="text-[13px] text-muted">{error}</p>
          <button
            type="button"
            onClick={() => void refetch()}
            className="mt-3 cursor-pointer rounded-field border border-line px-3 py-1.5 text-[13px] text-body transition hover:bg-line-soft"
          >
            Qayta urinish
          </button>
        </div>
      ) : filtered.length === 0 ? (
        <div className="panel">
          <EmptyState
            icon={UsersRound}
            title="Hozircha foydalanuvchi yo‘q"
            description="Ilovada ro‘yxatdan o‘tgan foydalanuvchilar shu yerda paydo bo‘ladi."
          />
        </div>
      ) : (
        <TableCard<UserRow>
          columns={columns}
          dataSource={paged}
          rowKey="id"
          scroll={{ x: 820 }}
          footer={
            <PaginationBar
              total={rows.length}
              filtered={filtered.length}
              pageSize={PAGE_SIZE}
              onChange={setPage}
            />
          }
        />
      )}
    </div>
  );
};

export default UsersPage;
