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
import { useNotify } from "@/hooks/useNotify";
import { api } from "@/lib/api";
import { BookOpen, Plus, Search, SquarePen, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import type { TableProps } from "antd";
import type { Story } from "@/types/api";
import { dedupeById, toStoryRow, type StoryRow } from "@/utils/presenters";

const PAGE_SIZE = 6;

const StoriesPage = () => {
  const navigate = useNavigate();
  const notify = useNotify();

  const { data, isLoading, error, refetch, setData } = useApi<Story[]>(
    endpoints.stories.list,
  );

  const [search, setSearch] = useState("");
  const [tab, setTab] = useState<TabKey>("all");
  const [page, setPage] = useState(1);

  const rows = useMemo(
    () => dedupeById((data ?? []).map(toStoryRow)),
    [data],
  );

  const counts = useMemo(
    () => ({
      all: rows.length,
      draft: rows.filter((r) => r.status === "draft").length,
      review: rows.filter((r) => r.status === "review").length,
      published: rows.filter((r) => r.status === "published").length,
    }),
    [rows],
  );

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return rows.filter((row) => {
      if (tab !== "all" && row.status !== tab) return false;
      if (!query) return true;
      return `${row.title} ${row.originalTitle} ${row.authorName} ${row.categories.join(" ")}`
        .toLowerCase()
        .includes(query);
    });
  }, [rows, search, tab]);

  const paged = useMemo(
    () => filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE),
    [filtered, page],
  );

  const del = useDeleteConfirm({
    remove: (id) => api.delete(endpoints.stories.remove(id as number)),
    onDeleted: (id) =>
      setData(rows.filter((row) => row.id !== id) as unknown as Story[]),
    subject: "Bu hikoya ro‘yxatidan o‘chiriladi",
    describe: (id) => {
      const row = rows.find((r) => r.id === id);
      return row ? { id, title: row.title, image: row.image } : null;
    },
  });

  const columns: TableProps<StoryRow>["columns"] = [
    {
      title: "",
      key: "image",
      width: 56,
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
      title: "Kategoriya",
      dataIndex: "categories",
      responsive: ["lg"],
      width: 170,
      render: (list: string[]) =>
        list.length ? (
          <span className="truncate text-[13px] text-body">
            {list.join(", ")}
          </span>
        ) : (
          "—"
        ),
    },
    {
      title: "Autor",
      dataIndex: "authorName",
      responsive: ["md"],
      width: 160,
    },
    {
      title: "Holat",
      dataIndex: "status",
      width: 130,
      render: (status: StatusKey) => <StatusTag status={status} />,
    },
    {
      title: "",
      key: "actions",
      align: "right",
      width: 92,
      render: (_, row) => (
        <div className="flex items-center justify-end gap-2">
          <button
            type="button"
            title="Tahrirlash"
            aria-label="Tahrirlash"
            onClick={() => navigate(`/dashboard/stories/${row.id}`)}
            className="cursor-pointer text-brand transition hover:opacity-70"
          >
            <SquarePen className="size-4" />
          </button>
          <button
            type="button"
            title="O'chirish"
            aria-label="O'chirish"
            onClick={() => del.ask(row.id)}
            className="cursor-pointer text-muted transition hover:text-danger"
          >
            <Trash2 className="size-4" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Hikoyalar"
        subtitle="Bolalar uchun yozilgan hikoyalar va ularning audio fayllarini boshqaring."
        meta={`Jami ${counts.all} ta hikoya`}
        actions={
          <button
            type="button"
            onClick={() => notify.info("Yangi hikoya formasi keyingi bosqichda")}
            className="flex cursor-pointer items-center gap-1.5 rounded-field bg-brand px-3.5 py-2 text-[13px] font-medium text-white transition hover:bg-brand-hover"
          >
            <Plus className="size-4" />
            Yangi Hikoya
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
        tabs={LIST_TABS.map((t) => ({ ...t, count: counts[t.key] }))}
        active={tab}
        onChange={(key) => {
          setTab(key as TabKey);
          setPage(1);
        }}
      />

      {isLoading ? (
        <TableCard<StoryRow> loading />
      ) : error ? (
        <div className="panel p-5">
          <p className="text-[14px] font-medium text-ink">
            Ma’lumotni yuklab bo‘lmadi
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
            icon={BookOpen}
            title="Hozircha hikoya yo‘q"
            description="Barcha hikoyalar shu yerda. Tanlangan hikoyalar shu yerda paydo bo‘ladi."
            action={{
              label: "Yangi Hikoya",
              icon: <Plus className="size-4" />,
              onClick: () => notify.info("Yangi hikoya formasi keyingi bosqichda"),
            }}
          />
        </div>
      ) : (
        <TableCard<StoryRow>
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
}

export default StoriesPage;