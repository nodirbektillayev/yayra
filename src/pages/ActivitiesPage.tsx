import EmptyState from "@/components/ui/EmptyState";
import PageHeader from "@/components/ui/PageHeader";
import PaginationBar from "@/components/ui/PaginationBar";
import StatusTag from "@/components/ui/StatusTag";
import { LIST_TABS, type StatusKey, type TabKey } from "@/config/status";
import TableCard from "@/components/ui/TableCard";
import TabsFilter from "@/components/ui/TabsFilter";
import Thumb from "@/components/ui/Thumb";
import { endpoints } from "@/config/endpoints";
import { useApi } from "@/hooks/useApi";
import { useDeleteConfirm } from "@/hooks/useDeleteConfirm";
import { api } from "@/lib/api";
import { Plus, Search, Shapes, SquarePen, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import type { TableProps } from "antd";
import type { Activity } from "@/types/api";
import { formatDate } from "@/utils/formatters";
import {
  dedupeById,
  toActivityRow,
  type ActivityRow,
} from "@/utils/presenters";

const PAGE_SIZE = 6;

const ActivitiesPage = () => {
  const navigate = useNavigate();

  const { data, isLoading, error, refetch, setData } = useApi<Activity[]>(
    endpoints.activities.list,
  );

  const [search, setSearch] = useState("");
  const [tab, setTab] = useState<TabKey>("all");
  const [page, setPage] = useState(1);

  const rows = useMemo(
    () =>
      dedupeById(
        (data ?? []).map((item) => {
          const row = toActivityRow(item);
          const raw = String(
            (item as unknown as { status?: string }).status ?? "",
          ).toUpperCase();
          const status = (
            ["DRAFT", "REVIEW", "PUBLISHED"].includes(raw) ? raw : row.status
          ) as StatusKey;
          return { ...row, status };
        }),
      ),
    [data],
  );

  const counts = useMemo(
    () => ({
      all: rows.length,
      DRAFT: rows.filter((r) => r.status === "DRAFT").length,
      REVIEW: rows.filter((r) => r.status === "REVIEW").length,
      PUBLISHED: rows.filter((r) => r.status === "PUBLISHED").length,
    }),
    [rows],
  );

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return rows.filter((row) => {
      const matchesTab = tab === "all" || row.status === tab;
      if (!matchesTab) return false;
      if (!query) return true;
      return `${row.title} ${row.originalTitle} ${row.category}`
        .toLowerCase()
        .includes(query);
    });
  }, [rows, search, tab]);

  const paged = useMemo(
    () => filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE),
    [filtered, page],
  );

  const del = useDeleteConfirm({
    remove: (id) => api.delete(endpoints.activities.remove(id as number)),

    onDeleted: (id) => setData((data ?? []).filter((item) => item.id !== id)),
    subject: "Bu activity ro‘yxatidan o‘chiriladi",
    describe: (id) => {
      const row = rows.find((r) => r.id === id);
      return row ? { id, title: row.title, image: row.image } : null;
    },
  });

  const columns: TableProps<ActivityRow>["columns"] = [
    {
      title: "",
      key: "image",
      width: 100,
      render: (_, row) => <Thumb src={row.image} alt={row.title} size="md" />,
    },
    {
      title: "Nomi",
      dataIndex: "title",
      render: (title: string, row) => (
        <div className="min-w-0">
          <p className="truncate text-[13px] font-medium text-ink">{title}</p>
          <p className="truncate text-[12px] text-muted">{row.originalTitle}</p>
        </div>
      ),
    },
    {
      title: "Yosh",
      dataIndex: "ageRange",
      responsive: ["md"],
      width: 110,
    },
    {
      title: "Davomiylik",
      dataIndex: "duration",
      responsive: ["lg"],
      width: 120,
    },
    {
      title: "Kategoriya",
      dataIndex: "category",
      responsive: ["lg"],
      width: 150,
    },
    {
      title: "Holati",
      dataIndex: "status",
      width: 130,
      render: (status: StatusKey) => <StatusTag status={status} />,
    },
    {
      title: "Yangilangan sana",
      dataIndex: "date",
      responsive: ["xl"],
      width: 140,
      render: (date: string | null) => (
        <span className="text-[12px] text-muted">
          {date ? formatDate(date) : "—"}
        </span>
      ),
    },
    {
      title: "Amallar",
      key: "actions",
      align: "right",
      width: 92,
      render: (_, row) => (
        <div className="flex items-center justify-end gap-2">
          <IconAction
            label="Tahrirlash"
            onClick={() => navigate(`/dashboard/activities/${row.id}/edit`)}
          >
            <SquarePen className="size-4" />
          </IconAction>
          <IconAction label="O'chirish" danger onClick={() => del.ask(row.id)}>
            <Trash2 className="size-4" />
          </IconAction>
        </div>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Activities"
        subtitle="Bolalar bilan birga bajariladigan mashg‘ulotlarni boshqaring."
        meta={`Jami ${counts.all} ta activity`}
        actions={
          <button
            type="button"
            onClick={() => navigate("/dashboard/activities/new")}
            className="flex cursor-pointer items-center gap-1.5 rounded-field bg-brand px-3.5 py-2 text-[13px] font-medium text-white transition hover:bg-brand-hover"
          >
            <Plus className="size-4" />
            Yangi activity
          </button>
        }
      />

      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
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
      </div>

      <TabsFilter
        className="mb-4"
        tabs={LIST_TABS.map((t) => ({
          ...t,
          count: counts[t.key],
        }))}
        active={tab}
        onChange={(key) => {
          setTab(key as TabKey);
          setPage(1);
        }}
      />

      {isLoading ? (
        <TableCard<ActivityRow> loading />
      ) : error ? (
        <div className="panel p-5">
          <p className="text-[14px] font-medium text-ink">
            Ma'lumotni yuklab bo'lmadi
          </p>
          <p className="mt-1 text-[13px] text-muted">{error}</p>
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
            icon={Shapes}
            title="Hozircha activity yo‘q"
            description="Yangi activity qo‘shing, u shu yerda paydo bo‘ladi."
            action={{
              label: "Yangi activity",
              icon: <Plus className="size-4" />,
              onClick: () => navigate("/dashboard/activities/new"),
            }}
          />
        </div>
      ) : (
        <TableCard<ActivityRow>
          columns={columns}
          dataSource={paged}
          rowKey="id"
          scroll={{ x: 860 }}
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

      {del.dialog}
    </div>
  );
};

interface IconActionProps {
  children: React.ReactNode;
  label: string;
  onClick: () => void;
  danger?: boolean;
}

function IconAction({ children, label, onClick, danger }: IconActionProps) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      onClick={onClick}
      className={`cursor-pointer transition ${
        danger ? "text-muted hover:text-danger" : "text-brand hover:opacity-70"
      }`}
    >
      {children}
    </button>
  );
}

export default ActivitiesPage;
