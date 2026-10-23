// import NameLangModal, {
//   type NameLangDraft,
// } from "@/components/form/NameLangModal";
// import EmptyState from "@/components/ui/EmptyState";
// import PageHeader from "@/components/ui/PageHeader";
// import PaginationBar from "@/components/ui/PaginationBar";
// import TabsFilter from "@/components/ui/TabsFilter";
// import { endpoints } from "@/config/endpoints";
// import { useApi } from "@/hooks/useApi";
// import { useDeleteConfirm } from "@/hooks/useDeleteConfirm";
// import { api } from "@/lib/api";
// import type { GenreItem, Lang, Story } from "@/types/api";
// import { Plus, Search, SquarePen, Tags, Trash2 } from "lucide-react";
// import { useEffect, useMemo, useState } from "react";

// const PAGE_SIZE = 100;

// const LANG_LABELS: { key: Lang | "all"; label: string }[] = [
//   { key: "all", label: "Hammasi" },
//   { key: "uz", label: "O‘zbekcha" },
//   { key: "ru", label: "Русский" },
//   { key: "en", label: "English" },
// ];

// interface GenreRow {
//   id: number;

//   names: Partial<Record<Lang, string>>;
//   storyCount: number;
// }

// const GenresPage = () => {
//   const [search, setSearch] = useState("");
//   const [debouncedSearch, setDebouncedSearch] = useState("");
//   const [lang, setLang] = useState<Lang | "all">("all");
//   const [page, setPage] = useState(0);
//   const [draft, setDraft] = useState<NameLangDraft | null>(null);

//   useEffect(() => {
//     const timer = window.setTimeout(() => {
//       setDebouncedSearch(search.trim());
//     }, 300);
//     return () => window.clearTimeout(timer);
//   }, [search]);

//   const { data, isLoading, error, refetch, setData } = useApi<GenreItem[]>(
//     endpoints.genres.list,

//     {
//       params: {
//         page,
//         size: PAGE_SIZE,
//         ...(debouncedSearch ? { search: debouncedSearch } : {}),
//         ...(lang !== "all" ? { lang } : {}),
//       },
//     },
//   );
//   console.log(data);

//   const stories = useApi<Story[]>(endpoints.stories.list);

//   const rows = useMemo<GenreRow[]>(() => {
//     const map = new Map<number, Partial<Record<Lang, string>>>();
//     for (const item of data ?? []) {
//       const names = map.get(item.id) ?? {};
//       names[item.lang] = item.name;
//       map.set(item.id, names);
//     }

//     const counts = new Map<number, number>();
//     for (const story of stories.data ?? []) {
//       const seenInStory = new Set<number>();
//       for (const genre of story.genres ?? []) {
//         if (seenInStory.has(genre.id)) continue;
//         seenInStory.add(genre.id);
//         counts.set(genre.id, (counts.get(genre.id) ?? 0) + 1);
//       }
//     }

//     return [...map.entries()].map(([id, names]) => ({
//       id,
//       names,
//       storyCount: counts.get(id) ?? 0,
//     }));
//   }, [data, stories.data]);

//   const counts = useMemo(
//     () => ({
//       all: rows.length,
//       uz: rows.filter((r) => r.names.uz).length,
//       ru: rows.filter((r) => r.names.ru).length,
//       en: rows.filter((r) => r.names.en).length,
//     }),
//     [rows],
//   );

//   const del = useDeleteConfirm({
//     remove: (id) => api.delete(endpoints.genres.remove(id as number)),
//     onDeleted: (id) =>
//       setData((data ?? []).filter((item) => item.id !== id) as GenreItem[]),
//     subject: "Bu janr ro‘yxatidan o‘chiriladi",
//     describe: (id) => {
//       const row = rows.find((r) => r.id === id);
//       return {
//         id,
//         title: row ? (row.names.uz ?? row.names.en ?? `#${id}`) : `#${id}`,
//       };
//     },
//   });

//   const tabs = LANG_LABELS.map((item) => ({
//     key: item.key,
//     label: item.label,
//     count: counts[item.key],
//   }));

//   return (
//     <div>
//       <PageHeader
//         title="Genres"
//         subtitle="Hikoyalarga biriktiriladigan janrlarni boshqaring."
//         meta={`${counts.all} ta janr`}
//         actions={
//           <button
//             type="button"
//             onClick={() => setDraft({ name: { uz: "", ru: "", en: "" } })}
//             className="flex cursor-pointer items-center gap-1.5 rounded-field bg-brand px-3.5 py-2 text-[13px] font-medium text-white transition hover:bg-brand-hover"
//           >
//             <Plus className="size-4" />
//             Yangi janr
//           </button>
//         }
//       />

//       <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
//         <label className="relative block w-full max-w-64">
//           <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-faint" />
//           <input
//             value={search}
//             onChange={(e) => {
//               setSearch(e.target.value);
//               setPage(1);
//             }}
//             placeholder="Qidirish"
//             className="w-full rounded-field border border-line bg-panel py-2 pr-3 pl-9 text-[13px] text-body outline-none transition placeholder:text-faint focus:border-brand focus:ring-2 focus:ring-brand-soft"
//           />
//         </label>
//       </div>

//       <TabsFilter
//         className="mb-4"
//         tabs={tabs}
//         active={lang}
//         onChange={(key) => {
//           setLang(key as Lang | "all");
//           setPage(1);
//         }}
//       />

//       {isLoading ? (
//         <div className="panel py-16 text-center text-[13px] text-muted">
//           Yuklanmoqda…
//         </div>
//       ) : error ? (
//         <div className="panel p-5">
//           <p className="text-[14px] font-medium text-ink">
//             Ma’lumotni yuklab bo‘lmadi
//           </p>
//           <p className="mt-1 text-[13px] text-muted">{error}</p>
//           <button
//             type="button"
//             onClick={() => void refetch()}
//             className="mt-3 cursor-pointer rounded-field border border-line px-3 py-1.5 text-[13px] text-body transition hover:bg-line-soft"
//           >
//             Qayta urinish
//           </button>
//         </div>
//       ) : rows.length === 0 ? (
//         <div className="panel">
//           <EmptyState
//             icon={Tags}
//             title="Hozircha janr yo‘q"
//             description="Hikoyalarga biriktirish uchun janrlar shu yerda paydo bo‘ladi."
//             action={{
//               label: "Yangi janr",
//               icon: <Plus className="size-4" />,
//               onClick: () => setDraft({ name: { uz: "", ru: "", en: "" } }),
//             }}
//           />
//         </div>
//       ) : (
//         <div className="panel overflow-hidden">
//           <table className="w-full">
//             <thead>
//               <tr className="border-b border-line-soft text-left">
//                 <Th>Nomi</Th>
//                 <Th className="hidden sm:table-cell">Faollikdagi</Th>
//                 <Th className="hidden md:table-cell">Tillar</Th>
//                 <Th className="w-24 text-right">Amallar</Th>
//               </tr>
//             </thead>
//             <tbody>
//               {rows.map((row) => (
//                 <tr
//                   key={row.id}
//                   className="border-b border-line-soft last:border-0 hover:bg-canvas"
//                 >
//                   <td className="px-5 py-3">
//                     <p className="truncate text-[13px] font-medium text-ink">
//                       {lang !== "all" && row.names[lang]
//                         ? row.names[lang]
//                         : (row.names.uz ?? row.names.en ?? row.names.ru ?? "—")}
//                     </p>
//                     {lang === "uz" && row.names.en && (
//                       <p className="truncate text-[12px] text-muted">
//                         {row.names.en}
//                       </p>
//                     )}
//                   </td>
//                   <td className="hidden px-5 py-3 text-[13px] text-body sm:table-cell">
//                     {row.storyCount} ta hikoya
//                   </td>
//                   <td className="hidden px-5 py-3 md:table-cell">
//                     <span className="flex flex-wrap gap-1">
//                       {(Object.keys(row.names) as Lang[]).map((code) => (
//                         <span
//                           key={code}
//                           className="rounded-md bg-line-soft px-1.5 py-0.5 text-[11px] uppercase text-muted"
//                         >
//                           {code}
//                         </span>
//                       ))}
//                     </span>
//                   </td>
//                   <td className="px-5 py-3">
//                     <div className="flex items-center justify-end gap-2">
//                       <button
//                         type="button"
//                         aria-label="Tahrirlash"
//                         onClick={() =>
//                           setDraft({
//                             id: row.id,
//                             name: {
//                               uz: row.names.uz ?? "",
//                               ru: row.names.ru ?? "",
//                               en: row.names.en ?? "",
//                             },
//                           })
//                         }
//                         className="cursor-pointer text-brand transition hover:opacity-70"
//                       >
//                         <SquarePen className="size-4" />
//                       </button>
//                       <button
//                         type="button"
//                         aria-label="O'chirish"
//                         onClick={() => del.ask(row.id)}
//                         className="cursor-pointer text-muted transition hover:text-danger"
//                       >
//                         <Trash2 className="size-4" />
//                       </button>
//                     </div>
//                   </td>
//                 </tr>
//               ))}
//             </tbody>
//           </table>

//           <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line-soft px-5 py-3">
//             <PaginationBar
//               total={rows.length}
//               filtered={rows.length}
//               pageSize={PAGE_SIZE}
//               onChange={setPage}
//             />
//           </div>
//         </div>
//       )}

//       {del.dialog}

//       <NameLangModal
//         open={draft !== null}
//         draft={draft}
//         onClose={() => setDraft(null)}
//         onSaved={() => void refetch()}
//         noun={{ singular: "janr", genitive: "Janrni" }}
//         endpoints={{
//           create: endpoints.genres.create,
//           update: endpoints.genres.update,
//         }}
//       />
//     </div>
//   );
// };

// function Th({
//   children,
//   className = "",
// }: {
//   children: React.ReactNode;
//   className?: string;
// }) {
//   return (
//     <th className={`px-5 py-3 text-[12px] font-medium text-muted ${className}`}>
//       {children}
//     </th>
//   );
// }

// export default GenresPage;

import NameLangModal, {
  type NameLangDraft,
} from "@/components/form/NameLangModal";
import EmptyState from "@/components/ui/EmptyState";
import PageHeader from "@/components/ui/PageHeader";
import PaginationBar from "@/components/ui/PaginationBar";
import TabsFilter from "@/components/ui/TabsFilter";
import { endpoints } from "@/config/endpoints";
import { useApi } from "@/hooks/useApi";
import { useDeleteConfirm } from "@/hooks/useDeleteConfirm";
import { api } from "@/lib/api";
import type { GenreItem, Lang, Story } from "@/types/api";
import { Plus, Search, SquarePen, Tags, Trash2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

const PAGE_SIZE = 100;

const LANG_LABELS: { key: Lang | "all"; label: string }[] = [
  { key: "all", label: "Hammasi" },
  { key: "uz", label: "O‘zbekcha" },
  { key: "ru", label: "Русский" },
  { key: "en", label: "English" },
];

interface GenreRow {
  id: number;
  names: Partial<Record<Lang, string>>;
  storyCount: number;
}

const GenresPage = () => {
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [lang, setLang] = useState<Lang | "all">("all");
  const [page, setPage] = useState(0);
  const [draft, setDraft] = useState<NameLangDraft | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(search.trim());
    }, 300);
    return () => window.clearTimeout(timer);
  }, [search]);

  const { data, isLoading, error, refetch, setData } = useApi<GenreItem[]>(
    endpoints.genres.list,
    {
      params: {
        page,
        size: PAGE_SIZE,
        ...(debouncedSearch ? { search: debouncedSearch } : {}),
        ...(lang !== "all" ? { lang } : {}),
      },
    },
  );

  const stories = useApi<Story[]>(endpoints.stories.list);

  const rows = useMemo<GenreRow[]>(() => {
    const map = new Map<number, Partial<Record<Lang, string>>>();
    for (const item of data ?? []) {
      const names = map.get(item.id) ?? {};

      // O'zgarish shu yerda: API dan lang null kelsa, avtomatik "en" deb qabul qilinadi
      const currentLang = item.lang || "en";
      names[currentLang as Lang] = item.name;

      map.set(item.id, names);
    }

    const counts = new Map<number, number>();
    for (const story of stories.data ?? []) {
      const seenInStory = new Set<number>();
      for (const genre of story.genres ?? []) {
        if (seenInStory.has(genre.id)) continue;
        seenInStory.add(genre.id);
        counts.set(genre.id, (counts.get(genre.id) ?? 0) + 1);
      }
    }

    return [...map.entries()].map(([id, names]) => ({
      id,
      names,
      storyCount: counts.get(id) ?? 0,
    }));
  }, [data, stories.data]);

  const counts = useMemo(
    () => ({
      all: rows.length,
      uz: rows.filter((r) => r.names.uz).length,
      ru: rows.filter((r) => r.names.ru).length,
      en: rows.filter((r) => r.names.en).length,
    }),
    [rows],
  );

  const del = useDeleteConfirm({
    remove: (id) => api.delete(endpoints.genres.remove(id as number)),
    onDeleted: (id) =>
      setData((data ?? []).filter((item) => item.id !== id) as GenreItem[]),
    subject: "Bu janr ro‘yxatidan o‘chiriladi",
    describe: (id) => {
      const row = rows.find((r) => r.id === id);
      return {
        id,
        title: row ? (row.names.uz ?? row.names.en ?? `#${id}`) : `#${id}`,
      };
    },
  });

  const tabs = LANG_LABELS.map((item) => ({
    key: item.key,
    label: item.label,
    count: counts[item.key],
  }));

  return (
    <div>
      <PageHeader
        title="Genres"
        subtitle="Hikoyalarga biriktiriladigan janrlarni boshqaring."
        meta={`${counts.all} ta janr`}
        actions={
          <button
            type="button"
            onClick={() => setDraft({ name: { uz: "", ru: "", en: "" } })}
            className="flex cursor-pointer items-center gap-1.5 rounded-field bg-brand px-3.5 py-2 text-[13px] font-medium text-white transition hover:bg-brand-hover"
          >
            <Plus className="size-4" />
            Yangi janr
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
        tabs={tabs}
        active={lang}
        onChange={(key) => {
          setLang(key as Lang | "all");
          setPage(1);
        }}
      />

      {isLoading ? (
        <div className="panel py-16 text-center text-[13px] text-muted">
          Yuklanmoqda…
        </div>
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
      ) : rows.length === 0 ? (
        <div className="panel">
          <EmptyState
            icon={Tags}
            title="Hozircha janr yo‘q"
            description="Hikoyalarga biriktirish uchun janrlar shu yerda paydo bo‘ladi."
            action={{
              label: "Yangi janr",
              icon: <Plus className="size-4" />,
              onClick: () => setDraft({ name: { uz: "", ru: "", en: "" } }),
            }}
          />
        </div>
      ) : (
        <div className="panel overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-line-soft text-left">
                <Th>Nomi</Th>
                <Th className="hidden sm:table-cell">Faollikdagi</Th>
                <Th className="hidden md:table-cell">Tillar</Th>
                <Th className="w-24 text-right">Amallar</Th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr
                  key={row.id}
                  className="border-b border-line-soft last:border-0 hover:bg-canvas"
                >
                  <td className="px-5 py-3">
                    <p className="truncate text-[13px] font-medium text-ink">
                      {lang !== "all" && row.names[lang]
                        ? row.names[lang]
                        : (row.names.uz ?? row.names.en ?? row.names.ru ?? "—")}
                    </p>
                    {lang === "uz" && row.names.en && (
                      <p className="truncate text-[12px] text-muted">
                        {row.names.en}
                      </p>
                    )}
                  </td>
                  <td className="hidden px-5 py-3 text-[13px] text-body sm:table-cell">
                    {row.storyCount} ta hikoya
                  </td>
                  <td className="hidden px-5 py-3 md:table-cell">
                    <span className="flex flex-wrap gap-1">
                      {(Object.keys(row.names) as Lang[]).map((code) => (
                        <span
                          key={code}
                          className="rounded-md bg-line-soft px-1.5 py-0.5 text-[11px] uppercase text-muted"
                        >
                          {code}
                        </span>
                      ))}
                    </span>
                  </td>
                  <td className="px-5 py-3">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        aria-label="Tahrirlash"
                        onClick={() =>
                          setDraft({
                            id: row.id,
                            name: {
                              uz: row.names.uz ?? "",
                              ru: row.names.ru ?? "",
                              en: row.names.en ?? "",
                            },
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
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line-soft px-5 py-3">
            <PaginationBar
              total={rows.length}
              filtered={rows.length}
              pageSize={PAGE_SIZE}
              onChange={setPage}
            />
          </div>
        </div>
      )}

      {del.dialog}

      <NameLangModal
        open={draft !== null}
        draft={draft}
        onClose={() => setDraft(null)}
        onSaved={() => void refetch()}
        noun={{ singular: "janr", genitive: "Janrni" }}
        endpoints={{
          create: endpoints.genres.create,
          update: endpoints.genres.update,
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

export default GenresPage;
