import AdminModal from "@/components/form/AdminModal";
import EmptyState from "@/components/ui/EmptyState";
import PageHeader from "@/components/ui/PageHeader";
import StatusTag from "@/components/ui/StatusTag";
import TableCard from "@/components/ui/TableCard";
import { endpoints } from "@/config/endpoints";
import { useApi } from "@/hooks/useApi";
import {
  BadgeCheck,
  PenLine,
  Search,
  ShieldCheck,
  UserPlus,
} from "lucide-react";
import { useMemo, useState } from "react";
import type { TableProps } from "antd";
import type { Admin } from "@/types/api";
import { toUserRow, type UserRow } from "@/utils/presenters";

const ROLES = [
  {
    key: "Asoschi",
    icon: BadgeCheck,
    description: "Barcha bo‘limlar uchun, hech qanday ogohlantirishsiz ruxsat.",
  },
  {
    key: "Kontent muharriri",
    icon: PenLine,
    description:
      "Activities, obakalar va media fayllarni tahrirlaydi, saqlaydi, lekin boshqa arxivlanadi.",
  },
];

const AdminsPage = () => {
  const { data, isLoading, error, refetch } = useApi<Admin[]>(
    endpoints.admins.list,
  );
  const [search, setSearch] = useState("");
  const [isAdding, setIsAdding] = useState(false);

  const rows = useMemo(() => (data ?? []).map(toUserRow), [data]);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return rows;
    return rows.filter((row) =>
      `${row.name} ${row.email} ${row.role ?? ""}`
        .toLowerCase()
        .includes(query),
    );
  }, [rows, search]);

  const columns: TableProps<UserRow>["columns"] = [
    {
      title: "Ism",
      dataIndex: "name",
      render: (name: string, row) => (
        <div className="flex items-center gap-3">
          <span className="flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-tile-red text-[11px] font-semibold text-danger">
            {row.avatar ? (
              <img src={row.avatar} alt="" className="size-full object-cover" />
            ) : (
              name.slice(0, 1).toUpperCase()
            )}
          </span>
          <p className="truncate text-[13px] font-medium text-ink">{name}</p>
        </div>
      ),
    },
    {
      title: "Email",
      dataIndex: "email",
      responsive: ["md"],
      width: 220,
      render: (email: string) => (
        <span className="text-[13px] text-body">{email}</span>
      ),
    },
    {
      title: "Rol",
      dataIndex: "role",
      width: 180,
      render: (role?: string) => (
        <span className="text-[13px] text-body">{role ?? "—"}</span>
      ),
    },
    {
      title: "Holat",
      dataIndex: "status",
      width: 120,
      render: (status: UserRow["status"]) =>
        status === "BLOCKED" ? (
          <StatusTag status="archived" />
        ) : (
          <StatusTag status="published" />
        ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Adminlar"
        subtitle="Ro‘yxatdan o‘tgan hamma adminlar va foydalanuvchilar."
        meta={`${rows.length} ta admin`}
        actions={
          <button
            type="button"
            onClick={() => setIsAdding(true)}
            className="flex cursor-pointer items-center gap-1.5 rounded-field bg-brand px-3.5 py-2 text-[13px] font-medium text-white transition hover:bg-brand-hover"
          >
            <UserPlus className="size-4" />
            Admin qo‘shish
          </button>
        }
      />

      <label className="relative mb-4 block w-full max-w-64">
        <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-faint" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Qidirish"
          className="w-full rounded-field border border-line bg-panel py-2 pr-3 pl-9 text-[13px] text-body outline-none transition placeholder:text-faint focus:border-brand focus:ring-2 focus:ring-brand-soft"
        />
      </label>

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
            icon={ShieldCheck}
            title="Hozircha admin yo‘q"
            description="Tizimga kirish huquqiga ega adminlar shu yerda paydo bo‘ladi."
            action={{
              label: "Admin qo‘shish",
              icon: <UserPlus className="size-4" />,
              onClick: () => setIsAdding(true),
            }}
          />
        </div>
      ) : (
        <TableCard<UserRow>
          columns={columns}
          dataSource={filtered}
          rowKey="id"
          scroll={{ x: 700 }}
        />
      )}

      {/* Rollar va huquqlar */}
      <section className="panel mt-4 p-5">
        <h2 className="mb-4 text-[14px] font-semibold text-ink">
          Rollar va huquqlar
        </h2>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {ROLES.map(({ key, icon: Icon, description }) => (
            <div key={key} className="rounded-card border border-line p-4">
              <div className="flex items-center gap-2">
                <span className="flex size-7 items-center justify-center rounded-lg bg-brand-soft text-brand">
                  <Icon className="size-4" />
                </span>
                <p className="text-[13px] font-semibold text-ink">{key}</p>
              </div>
              <p className="mt-2.5 text-[13px] leading-relaxed text-muted">
                {description}
              </p>
            </div>
          ))}
        </div>
      </section>
      <AdminModal
        open={isAdding}
        onClose={() => setIsAdding(false)}
        onSaved={() => void refetch()}
      />
    </div>
  );
};

export default AdminsPage;