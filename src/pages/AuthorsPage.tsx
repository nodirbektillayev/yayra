import AuthorModal, { type AuthorDraft } from "@/components/form/AuthorModal";
import EmptyState from "@/components/ui/EmptyState";
import PageHeader from "@/components/ui/PageHeader";
import PaginationBar from "@/components/ui/PaginationBar";
import TableCard from "@/components/ui/TableCard";
import { endpoints } from "@/config/endpoints";
import { useApi } from "@/hooks/useApi";
import { useDeleteConfirm } from "@/hooks/useDeleteConfirm";
import { api } from "@/lib/api";
import { Feather, Plus, Search, SquarePen, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import type { TableProps } from "antd";
import type { Author, Story } from "@/types/api";
import { toAuthorRow, type AuthorRow } from "@/utils/presenters";

const PAGE_SIZE = 10;

const AuthorsPage = () => {
  const { data, isLoading, error, refetch, setData } = useApi<Author[]>(
    endpoints.authors.list,
  );

  const stories = useApi<Story[]>(endpoints.stories.list);

  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [draft, setDraft] = useState<AuthorDraft | null>(null);

  const storyCountById = useMemo(() => {
    const counts = new Map<number, number>();
    for (const story of stories.data ?? []) {
      const authorId = story.author?.id;
      if (authorId === undefined) continue;
      counts.set(authorId, (counts.get(authorId) ?? 0) + 1);
    }
    return counts;
  }, [stories.data]);

  const rows = useMemo(
    () =>
      (data ?? []).map((author) =>
        toAuthorRow(author, storyCountById.get(author.id) ?? 0),
      ),
    [data, storyCountById],
  );

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return rows;
    return rows.filter((row) =>
      `${row.name} ${row.firstName} ${row.lastName}`
        .toLowerCase()
        .includes(query),
    );
  }, [rows, search]);

  const paged = useMemo(
    () => filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE),
    [filtered, page],
  );

  const del = useDeleteConfirm({
    remove: (id) => api.delete(endpoints.authors.remove(id as number)),
    onDeleted: (id) => setData((data ?? []).filter((a) => a.id !== id)),
    subject: "Bu muallif ro‘yxatidan o‘chiriladi",
    describe: (id) => {
      const row = rows.find((r) => r.id === id);
      return row ? { id, title: row.name } : null;
    },
  });

  const columns: TableProps<AuthorRow>["columns"] = [
    {
      title: "Ism",
      dataIndex: "name",
      render: (name: string, row) => (
        <div className="flex items-center gap-3">
          <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-tile-blue text-[11px] font-semibold text-brand">
            {row.initials}
          </span>
          <div className="min-w-0">
            <p className="truncate text-[13px] font-medium text-ink">{name}</p>
            <p className="truncate text-[12px] text-muted">
              {[row.firstName, row.middleName, row.lastName]
                .filter(Boolean)
                .join(" ")}
            </p>
          </div>
        </div>
      ),
    },
    {
      title: "Hikoyalar",
      dataIndex: "storyCount",
      width: 130,
      align: "center",
      render: (count: number) => (
        <span className="text-[13px] text-body">{count} ta</span>
      ),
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
            aria-label="Tahrirlash"
            onClick={() =>
              setDraft({
                id: row.id,
                firstName: row.firstName,
                middleName: row.middleName ?? "",
                lastName: row.lastName,
              })
            }
            className="cursor-pointer text-brand transition hover:opacity-70"
          >
            <SquarePen className="size-4" />
          </button>
          <button
            type="button"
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
        title="Authors"
        subtitle="Hikoya yozuvchi mualliflar ro‘yxati."
        meta={`${rows.length} ta muallif`}
        actions={
          <button
            type="button"
            onClick={() =>
              setDraft({ firstName: "", middleName: "", lastName: "" })
            }
            className="flex cursor-pointer items-center gap-1.5 rounded-field bg-brand px-3.5 py-2 text-[13px] font-medium text-white transition hover:bg-brand-hover"
          >
            <Plus className="size-4" />
            Yangi muallif
          </button>
        }
      />

      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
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

      {isLoading ? (
        <TableCard<AuthorRow> loading />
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
            icon={Feather}
            title="Hozircha muallif yo‘q"
            description="Hikoya yozuvchi mualliflar shu yerda paydo bo‘ladi."
            action={{
              label: "Yangi muallif",
              icon: <Plus className="size-4" />,
              onClick: () =>
                setDraft({ firstName: "", middleName: "", lastName: "" }),
            }}
          />
        </div>
      ) : (
        <TableCard<AuthorRow>
          columns={columns}
          dataSource={paged}
          rowKey="id"
          scroll={{ x: 560 }}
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

      <AuthorModal
        open={draft !== null}
        draft={draft}
        onClose={() => setDraft(null)}
        onSaved={() => void refetch()}
      />
    </div>
  );
};

export default AuthorsPage;
