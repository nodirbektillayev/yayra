import NameLangModal, {
  type NameLangDraft,
} from "@/components/form/NameLangModal";
import DataCard from "@/components/ui/DataCard";
import PageHeader from "@/components/ui/PageHeader";
import TabsFilter, { type FilterTab } from "@/components/ui/TabsFilter";
import { endpoints } from "@/config/endpoints";
import { useDeleteConfirm } from "@/hooks/useDeleteConfirm";
import { api } from "@/lib/api";
import { Info, Plus, SquarePen, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import type { Category } from "@/types/api";
import type { Lang } from "@/types/api";
import { useCrud } from "@/hooks/useCrud";

const TABS: FilterTab[] = [
  { key: "age", label: "Yosh guruhlari" },
  { key: "skill", label: "Skill" },
  { key: "setup", label: "Setup" },
  { key: "lesson", label: "Darslik" },
];

interface GroupRow {
  id: number;
  names: Record<string, string>;
  label: string;
  activeCount: number;
}

const CategoriesPage = () => {
  const [tab, setTab] = useState("age");
  const [lang, setLang] = useState<Lang>("uz");
  const [draft, setDraft] = useState<NameLangDraft | null>(null);

  const { items, isLoading, error, fetchAll } = useCrud<Category>({
    endpoints: { list: endpoints.categories.list },
  });

  // /categories { id, lang, name } — bir xil id li tillarni birlashtiramiz
  const groups = useMemo<GroupRow[]>(() => {
    const map = new Map<number, Record<string, string>>();
    for (const item of items) {
      const names = map.get(item.id) ?? {};
      names[item.lang] = item.name;
      map.set(item.id, names);
    }
    return [...map.entries()].map(([id, names]) => ({
      id,
      names,
      label:
        names[lang] ?? names.uz ?? names.en ?? Object.values(names)[0] ?? "",
      activeCount: 0,
    }));
  }, [items, lang]);

  const del = useDeleteConfirm({
    remove: (id) => api.delete(endpoints.categories.remove(id as number)),
    onDeleted: () => void fetchAll(),
    subject: "Bu kategoriya ro‘yxatidan o‘chiriladi",
    describe: (id) => {
      const group = groups.find((g) => g.id === id);
      return group ? { id, title: group.label } : null;
    },
  });

  return (
    <div>
      <PageHeader
        title="Kategoriyalar"
        subtitle="Yosh guruhlar va boshqa kategoriyalarni boshqaring."
        meta={`${groups.length} ta band`}
        actions={
          <button
            type="button"
            onClick={() => setDraft({ name: { [lang]: "" } })}
            className="flex cursor-pointer items-center gap-1.5 rounded-field bg-brand px-3.5 py-2 text-[13px] font-medium text-white transition hover:bg-brand-hover"
          >
            <Plus className="size-4" />
            Yangi guruh
          </button>
        }
      />

      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <TabsFilter tabs={TABS} active={tab} onChange={setTab} />

        <select
          value={lang}
          onChange={(e) => setLang(e.target.value as Lang)}
          aria-label="Til"
          className="cursor-pointer rounded-field border border-line bg-panel px-2.5 py-1.5 text-[13px] text-body outline-none transition focus:border-brand"
        >
          <option value="uz">O‘zbekcha</option>
          <option value="ru">Русский</option>
          <option value="en">English</option>
        </select>
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[1fr_280px]">
        <DataCard
          title={TABS.find((t) => t.key === tab)?.label}
          count={`${groups.length} ta band`}
          bodyClassName="p-0"
          footer={
            <button
              type="button"
              onClick={() => setDraft({ name: { [lang]: "" } })}
              className="cursor-pointer text-brand transition hover:underline"
            >
              + Yangi guruh qo‘shish
            </button>
          }
        >
          {isLoading ? (
            <p className="px-5 py-8 text-center text-[13px] text-muted">
              Yuklanmoqda…
            </p>
          ) : error ? (
            <div className="px-5 py-6">
              <p className="text-[13px] text-muted">{error}</p>
              <button
                type="button"
                onClick={() => void fetchAll()}
                className="mt-3 cursor-pointer rounded-field border border-line px-3 py-1.5 text-[13px] text-body transition hover:bg-line-soft"
              >
                Qayta urinish
              </button>
            </div>
          ) : (
            <table className="w-full">
              <thead>
                <tr className="border-b border-line-soft text-left">
                  <Th>Nomi</Th>
                  <Th className="hidden sm:table-cell">Faollikdagi</Th>
                  <Th className="w-24 text-right">Amallar</Th>
                </tr>
              </thead>
              <tbody>
                {groups.map((row) => (
                  <tr
                    key={row.id}
                    className="border-b border-line-soft last:border-0 hover:bg-canvas"
                  >
                    <td className="px-5 py-3">
                      <p className="text-[13px] font-medium text-ink">
                        {row.label}
                      </p>
                    </td>
                    <td className="hidden px-5 py-3 text-[13px] text-body sm:table-cell">
                      {row.names.en ?? "—"}
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          aria-label="Tahrirlash"
                          onClick={() =>
                            setDraft({ id: row.id, name: row.names })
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
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </DataCard>

        {/* Eslatma */}
        <aside className="panel h-fit p-5">
          <h3 className="text-[14px] font-semibold text-ink">Eslatma</h3>
          <span className="mt-3 mb-3 flex size-8 items-center justify-center rounded-lg bg-brand-soft text-brand">
            <Info className="size-4" />
          </span>
          <p className="text-[13px] leading-relaxed text-muted">
            Yangi guruh qo‘shishda u faqat bo‘sh holatda saqlanadi va faollikda
            ko‘rinmaydi.
          </p>
          <p className="mt-3 text-[13px] leading-relaxed text-muted">
            Organizer arxivdan o‘tganda, ko‘rinishni oldini olish uchun boshqa
            arxivlanadi.
          </p>
        </aside>
      </div>

      {del.dialog}

      <NameLangModal
        open={draft !== null}
        draft={draft}
        onClose={() => setDraft(null)}
        onSaved={() => void fetchAll()}
        endpoints={{
          create: endpoints.categories.create,
          update: endpoints.categories.update,
        }}
      />
    </div>
  );
};

function Th({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <th className={`px-5 py-3 text-[12px] font-medium text-muted ${className}`}>
      {children}
    </th>
  );
}

export default CategoriesPage;
