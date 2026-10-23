// import { SelectInput, TextArea, TextInput } from "@/components/form/Controls";
// import Field from "@/components/form/Field";
// import FileCard from "@/components/form/FileCard";
// import FormFooter from "@/components/form/FormFooter";
// import PageHeader from "@/components/ui/PageHeader";
// import StateMessage from "@/components/ui/StateMessage";
// import StatusTag from "@/components/ui/StatusTag";

// import { endpoints } from "@/config/endpoints";
// import { STATUS_OPTIONS, type StatusKey } from "@/config/status";
// import { useApi } from "@/hooks/useApi";
// import { useNotify } from "@/hooks/useNotify";
// import { api, getErrorMessage } from "@/lib/api";
// import type { Lang } from "@/types/api";

// import { Info } from "lucide-react";
// import { useEffect, useRef, useState } from "react";
// import { useNavigate, useParams } from "react-router-dom";

// interface StoryTranslation {
//   lang: Lang;
//   title: string;
//   content: string;
// }

// interface StoryResponse {
//   id: number | string;
//   title: string;
//   readingTime: number;
//   minAge: number;
//   maxAge: number;
//   status: StatusKey;
//   pictureUrl?: string | null;
//   authorId: number | null;
//   genreIds?: number[];
//   interests?: string[];
//   translations?: StoryTranslation[];
// }

// interface StoryForm {
//   title: string;
//   content: string;
//   readingTime: string;
//   minAge: string;
//   maxAge: string;
//   pictureUrl: string;
//   authorId: string;
//   genreIdsText: string;
//   interestsText: string;
//   lang: Lang;
//   status: StatusKey;
// }

// interface StoryPayload {
//   title: string;
//   readingTime: number;
//   minAge: number;
//   maxAge: number;
//   status: StatusKey;
//   pictureUrl: string | null;
//   authorId: number;
//   genreIds: number[];
//   interests: string[];
//   translations: StoryTranslation[];
// }

// const LANGS: { value: Lang; label: string }[] = [
//   { value: "uz", label: "O‘zbekcha" },
//   { value: "ru", label: "Русский" },
//   { value: "en", label: "English" },
// ];

// const createEmptyForm = (): StoryForm => ({
//   title: "",
//   content: "",
//   readingTime: "5",
//   minAge: "3",
//   maxAge: "7",
//   pictureUrl: "",
//   authorId: "",
//   genreIdsText: "",
//   interestsText: "",
//   lang: "uz",
//   status: "DRAFT",
// });

// const splitCommaSeparated = (value: string): string[] =>
//   value
//     .split(",")
//     .map((item) => item.trim())
//     .filter(Boolean);

// const isPositiveInteger = (value: string): boolean => {
//   if (!value.trim()) return false;

//   const number = Number(value);

//   return Number.isSafeInteger(number) && number > 0;
// };

// // Backend create so‘rovida faqat ID (son) qaytaradi,
// // lekin obyekt qaytarsa ham ishlayveradi.
// const extractCreatedId = (
//   created: number | string | StoryResponse | null | undefined,
// ): number | string | null => {
//   if (created === null || created === undefined) return null;
//   if (typeof created === "number" || typeof created === "string") {
//     return created;
//   }
//   return created.id ?? null;
// };

// const StoryFormPage = () => {
//   const { id } = useParams<{ id: string }>();
//   const navigate = useNavigate();
//   const notify = useNotify();

//   const isEdit = Boolean(id);

//   const story = useApi<StoryResponse>(
//     isEdit ? endpoints.stories.detail(id!) : null,
//     { enabled: isEdit },
//   );

//   const [form, setForm] = useState<StoryForm>(createEmptyForm);
//   const [errors, setErrors] = useState<Record<string, string>>({});
//   const [isSaving, setIsSaving] = useState(false);
//   const [isSubmitting, setIsSubmitting] = useState(false);

//   const [translations, setTranslations] = useState<StoryTranslation[]>([]);

//   const requestInFlight = useRef(false);
//   const initializedId = useRef<string | null>(null);

//   const data = story.data;
//   const isBusy = isSaving || isSubmitting;

//   useEffect(() => {
//     initializedId.current = null;
//     // eslint-disable-next-line react-hooks/set-state-in-effect
//     setForm(createEmptyForm());
//     setTranslations([]);
//     setErrors({});
//   }, [id]);

//   useEffect(() => {
//     if (!id || !data) return;

//     if (String(data.id) !== String(id)) return;
//     if (initializedId.current === String(id)) return;

//     const existingTranslations = data.translations ?? [];

//     const translation =
//       existingTranslations.find((item) => item.lang === "uz") ??
//       existingTranslations[0];

//     setTranslations(existingTranslations);

//     setForm({
//       title: translation?.title ?? data.title ?? "",
//       content: translation?.content ?? "",
//       readingTime: String(data.readingTime ?? 5),
//       minAge: String(data.minAge ?? 3),
//       maxAge: String(data.maxAge ?? 7),
//       pictureUrl: data.pictureUrl ?? "",
//       authorId:
//         data.authorId === null || data.authorId === undefined
//           ? ""
//           : String(data.authorId),
//       genreIdsText: (data.genreIds ?? []).join(", "),
//       interestsText: (data.interests ?? []).join(", "),
//       lang: translation?.lang ?? "uz",
//       status: data.status ?? "DRAFT",
//     });

//     initializedId.current = String(id);
//   }, [id, data]);

//   const patch = <K extends keyof StoryForm>(key: K, value: StoryForm[K]) => {
//     setForm((prev) => ({
//       ...prev,
//       [key]: value,
//     }));

//     setErrors((prev) => {
//       const next = { ...prev };
//       delete next[key];
//       return next;
//     });
//   };

//   // Til almashtirilganda joriy matnni o‘z tilida saqlab,
//   // tanlangan tilning tarjimasini ko‘rsatamiz.
//   const changeLanguage = (lang: Lang) => {
//     if (lang === form.lang) return;

//     const updatedTranslations: StoryTranslation[] = [
//       ...translations.filter((item) => item.lang !== form.lang),
//       {
//         lang: form.lang,
//         title: form.title,
//         content: form.content,
//       },
//     ];

//     const target = updatedTranslations.find((item) => item.lang === lang);

//     setTranslations(updatedTranslations);

//     setForm((prev) => ({
//       ...prev,
//       lang,
//       title: target?.title ?? "",
//       content: target?.content ?? "",
//     }));

//     setErrors({});
//   };

//   const validate = (): boolean => {
//     const next: Record<string, string> = {};

//     if (!form.title.trim()) {
//       next.title = "Hikoya nomini kiriting";
//     }

//     if (!form.content.trim()) {
//       next.content = "Hikoya matnini kiriting";
//     }

//     if (!isPositiveInteger(form.readingTime)) {
//       next.readingTime = "O‘qish vaqti musbat butun son bo‘lishi kerak";
//     }

//     if (!isPositiveInteger(form.minAge)) {
//       next.minAge = "Minimal yoshni musbat butun son sifatida kiriting";
//     }

//     if (!isPositiveInteger(form.maxAge)) {
//       next.maxAge = "Maksimal yoshni musbat butun son sifatida kiriting";
//     }

//     if (
//       !next.minAge &&
//       !next.maxAge &&
//       Number(form.minAge) > Number(form.maxAge)
//     ) {
//       next.maxAge = "Maksimal yosh minimal yoshdan kichik bo‘lishi mumkin emas";
//     }

//     if (!isPositiveInteger(form.authorId)) {
//       next.authorId = "To‘g‘ri muallif ID sini kiriting";
//     }

//     const genreIds = splitCommaSeparated(form.genreIdsText);

//     if (genreIds.some((genreId) => !isPositiveInteger(genreId))) {
//       next.genreIdsText =
//         "Janr ID lari musbat butun son bo‘lishi kerak. Masalan: 1, 2";
//     }

//     // Boshqa til tarjimalarida yarim to‘ldirilgan yozuv bo‘lmasin.
//     const hasIncompleteTranslation = translations
//       .filter((item) => item.lang !== form.lang)
//       .some(
//         (item) => Boolean(item.title.trim()) !== Boolean(item.content.trim()),
//       );

//     if (hasIncompleteTranslation) {
//       next.translations =
//         "Boshqa tillardagi tarjimalarda nom va matnni to‘liq kiriting";
//     }

//     setErrors(next);

//     return Object.keys(next).length === 0;
//   };

//   const buildPayload = (status: StatusKey): StoryPayload => {
//     const currentTranslation: StoryTranslation = {
//       lang: form.lang,
//       title: form.title.trim(),
//       content: form.content.trim(),
//     };

//     const otherTranslations = translations
//       .filter((item) => item.lang !== form.lang)
//       .map((item) => ({
//         ...item,
//         title: item.title.trim(),
//         content: item.content.trim(),
//       }))
//       .filter((item) => item.title && item.content);

//     return {
//       title: form.title.trim(),
//       readingTime: Number(form.readingTime),
//       minAge: Number(form.minAge),
//       maxAge: Number(form.maxAge),
//       status,
//       pictureUrl: form.pictureUrl.trim() || null,
//       authorId: Number(form.authorId),
//       genreIds: Array.from(
//         new Set(
//           splitCommaSeparated(form.genreIdsText).map((item) => Number(item)),
//         ),
//       ),
//       interests: Array.from(new Set(splitCommaSeparated(form.interestsText))),
//       translations: [...otherTranslations, currentTranslation],
//     };
//   };

//   const persist = async (
//     status: StatusKey,
//     saveOnly = false,
//   ): Promise<void> => {
//     if (requestInFlight.current) return;

//     if (!validate()) {
//       notify.warning("Maydonlarni to‘g‘ri to‘ldiring");
//       return;
//     }

//     requestInFlight.current = true;

//     if (saveOnly) {
//       setIsSaving(true);
//     } else {
//       setIsSubmitting(true);
//     }

//     try {
//       const payload = buildPayload(status);

//       if (isEdit) {
//         const updated = await api.put<StoryResponse | null>(
//           endpoints.stories.update(id!),
//           payload,
//         );

//         // Backend yangilangan obyekt qaytarsagina state'ni yangilaymiz.
//         if (updated && typeof updated === "object") {
//           story.setData(updated);
//         }

//         setForm((prev) => ({
//           ...prev,
//           status,
//         }));

//         setTranslations(payload.translations);

//         notify.success(saveOnly ? "O‘zgarishlar saqlandi" : "Hikoya saqlandi");

//         if (!saveOnly) {
//           navigate("/dashboard/stories");
//         }
//       } else {
//         const created = await api.post<number | string | StoryResponse | null>(
//           endpoints.stories.create,
//           payload,
//         );

//         const createdId = extractCreatedId(created);

//         notify.success("Hikoya yaratildi");

//         // ID kelmasa, noto‘g‘ri detail URLga o‘tmaymiz.
//         if (saveOnly && createdId !== null) {
//           navigate(`/dashboard/stories/${createdId}`, {
//             replace: true,
//           });
//         } else {
//           navigate("/dashboard/stories", {
//             replace: true,
//           });
//         }
//       }
//     } catch (err) {
//       notify.error(getErrorMessage(err));
//     } finally {
//       requestInFlight.current = false;
//       setIsSaving(false);
//       setIsSubmitting(false);
//     }
//   };

//   return (
//     <div>
//       <PageHeader
//         title={isEdit ? "Hikoya tahrirlash" : "Yangi hikoya"}
//         subtitle={
//           isEdit ? "Hikoya ma’lumotlarini tahrirlash" : "Yangi material"
//         }
//         back={{
//           label: "Hikoyalar",
//           onClick: () => navigate("/dashboard/stories"),
//         }}
//         badge={<StatusTag status={form.status} />}
//       />

//       <StateMessage
//         isLoading={isEdit && story.isLoading}
//         error={isEdit ? story.error : null}
//         onRetry={() => void story.refetch()}
//       >
//         <form
//           onSubmit={(e) => {
//             e.preventDefault();
//             void persist(form.status);
//           }}
//         >
//           <fieldset
//             disabled={isBusy}
//             className="grid min-w-0 grid-cols-1 gap-4 border-0 p-0 lg:grid-cols-[1fr_300px]"
//           >
//             <div className="space-y-4">
//               <section className="panel p-5">
//                 <h3 className="mb-4 text-[14px] font-semibold text-ink">
//                   Hikoya ma’lumotlari
//                 </h3>

//                 <Field label="Nomi" required error={errors.title}>
//                   <TextInput
//                     value={form.title}
//                     invalid={Boolean(errors.title)}
//                     onChange={(e) => patch("title", e.target.value)}
//                     placeholder="Hikoya nomini kiriting"
//                   />
//                 </Field>

//                 <Field
//                   label="Hikoya matni"
//                   className="mt-4"
//                   required
//                   error={errors.content}
//                 >
//                   <TextArea
//                     rows={14}
//                     value={form.content}
//                     invalid={Boolean(errors.content)}
//                     onChange={(e) => patch("content", e.target.value)}
//                     placeholder="Hikoya matnini kiriting"
//                   />
//                 </Field>
//               </section>

//               <section className="panel p-5">
//                 <h3 className="mb-4 text-[14px] font-semibold text-ink">
//                   Tarjima tili
//                 </h3>

//                 <Field label="Til" error={errors.translations}>
//                   <SelectInput
//                     value={form.lang}
//                     onChange={(e) => changeLanguage(e.target.value as Lang)}
//                   >
//                     {LANGS.map(({ value, label }) => (
//                       <option key={value} value={value}>
//                         {label}
//                       </option>
//                     ))}
//                   </SelectInput>
//                 </Field>

//                 <p className="mt-3 text-[12px] text-muted">
//                   Har bir til uchun nom va hikoya matnini alohida kiriting.
//                 </p>
//               </section>

//               <section className="panel p-5">
//                 <h3 className="mb-4 text-[14px] font-semibold text-ink">
//                   Qo‘shimcha ma’lumotlar
//                 </h3>

//                 <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
//                   <Field
//                     label="O‘qish vaqti (daqiqa)"
//                     required
//                     error={errors.readingTime}
//                   >
//                     <TextInput
//                       type="number"
//                       min={1}
//                       step={1}
//                       value={form.readingTime}
//                       invalid={Boolean(errors.readingTime)}
//                       onChange={(e) => patch("readingTime", e.target.value)}
//                     />
//                   </Field>

//                   <Field label="Muallif ID" required error={errors.authorId}>
//                     <TextInput
//                       type="number"
//                       min={1}
//                       step={1}
//                       value={form.authorId}
//                       invalid={Boolean(errors.authorId)}
//                       onChange={(e) => patch("authorId", e.target.value)}
//                       placeholder="Masalan: 1"
//                     />
//                   </Field>
//                 </div>

//                 <Field
//                   label="Janr ID lari"
//                   className="mt-4"
//                   error={errors.genreIdsText}
//                 >
//                   <TextInput
//                     value={form.genreIdsText}
//                     invalid={Boolean(errors.genreIdsText)}
//                     onChange={(e) => patch("genreIdsText", e.target.value)}
//                     placeholder="Masalan: 1, 2"
//                   />

//                   <p className="mt-1 text-[12px] text-muted">
//                     Backenddagi mavjud janr ID larini vergul bilan ajrating.
//                   </p>
//                 </Field>

//                 <Field label="Qiziqishlar" className="mt-4">
//                   <TextInput
//                     value={form.interestsText}
//                     onChange={(e) => patch("interestsText", e.target.value)}
//                     placeholder="Masalan: space, kindness"
//                   />

//                   <p className="mt-1 text-[12px] text-muted">
//                     Qiymatlarni vergul bilan ajrating.
//                   </p>
//                 </Field>
//               </section>
//             </div>

//             <aside className="space-y-4">
//               <FileCard
//                 title="Asosiy rasm"
//                 kind="image"
//                 value={form.pictureUrl}
//                 onChange={(url) => patch("pictureUrl", url ?? "")}
//                 caption="Hikoya uchun rasm"
//               />

//               <section className="panel p-5">
//                 <h3 className="mb-4 text-[14px] font-semibold text-ink">
//                   Yosh oralig‘i va holat
//                 </h3>

//                 <div className="space-y-4">
//                   <Field label="Minimal yosh" required error={errors.minAge}>
//                     <TextInput
//                       type="number"
//                       min={1}
//                       step={1}
//                       value={form.minAge}
//                       invalid={Boolean(errors.minAge)}
//                       onChange={(e) => patch("minAge", e.target.value)}
//                       placeholder="Masalan: 3"
//                     />
//                   </Field>

//                   <Field label="Maksimal yosh" required error={errors.maxAge}>
//                     <TextInput
//                       type="number"
//                       min={form.minAge || 1}
//                       step={1}
//                       value={form.maxAge}
//                       invalid={Boolean(errors.maxAge)}
//                       onChange={(e) => patch("maxAge", e.target.value)}
//                       placeholder="Masalan: 7"
//                     />
//                   </Field>

//                   <Field label="Holat">
//                     <SelectInput
//                       value={form.status}
//                       onChange={(e) =>
//                         patch("status", e.target.value as StatusKey)
//                       }
//                     >
//                       {STATUS_OPTIONS.map((option) => (
//                         <option key={option.value} value={option.value}>
//                           {option.label}
//                         </option>
//                       ))}
//                     </SelectInput>
//                   </Field>
//                 </div>

//                 <p className="mt-4 flex items-start gap-2 rounded-field bg-brand-soft/60 px-3 py-2.5 text-[12px] text-brand">
//                   <Info className="mt-0.5 size-3.5 shrink-0" />
//                   Maksimal yosh minimal yoshdan kichik bo‘lishi mumkin emas.
//                 </p>
//               </section>
//             </aside>

//             <div className="lg:col-span-2">
//               <FormFooter
//                 onCancel={() => navigate("/dashboard/stories")}
//                 onSave={() => void persist(form.status, true)}
//                 onSubmit={() => void persist(form.status)}
//                 isSaving={isSaving}
//                 isSubmitting={isSubmitting}
//               />
//             </div>
//           </fieldset>
//         </form>
//       </StateMessage>
//     </div>
//   );
// };

// export default StoryFormPage;

import { SelectInput, TextArea, TextInput } from "@/components/form/Controls";
import Field from "@/components/form/Field";
import FileCard from "@/components/form/FileCard";
import FormFooter from "@/components/form/FormFooter";
import PageHeader from "@/components/ui/PageHeader";
import StateMessage from "@/components/ui/StateMessage";
import StatusTag from "@/components/ui/StatusTag";

import { endpoints } from "@/config/endpoints";
import { STATUS_OPTIONS, type StatusKey } from "@/config/status";
import { useApi } from "@/hooks/useApi";
import { useNotify } from "@/hooks/useNotify";
import { api, getErrorMessage } from "@/lib/api";
import type { Lang } from "@/types/api";

import { Info } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

interface StoryTranslation {
  lang: Lang;
  title: string;
  content: string;
  audioUrl?: string | null;
}

// GET /stories/{id} javobi
interface StoryResponse {
  id: number | string;
  title: string;
  readingTime: number;
  minAge: number;
  maxAge: number;
  status: StatusKey;
  pictureUrl?: string | null;
  voiceUrl?: string | null;
  author?: { id: number } | null;
  genres?: { id: number; name: string }[];
  translations?: StoryTranslation[];
}

interface StoryForm {
  title: string;
  content: string;
  readingTime: string;
  minAge: string;
  maxAge: string;
  pictureUrl: string;
  voiceUrl: string;
  authorId: string;
  genreIdsText: string;
  interestsText: string;
  lang: Lang;
  status: StatusKey;
}

// Payload'dagi tarjima: audioUrl faqat qiymati bo‘lsa yuboriladi.
interface PayloadTranslation {
  lang: Lang;
  title: string;
  content: string;
  audioUrl?: string;
}

// POST / PUT body
interface StoryPayload {
  title: string;
  readingTime: number;
  minAge: number;
  maxAge: number;
  status: StatusKey;
  pictureUrl: string | null;
  voiceUrl?: string;
  authorId: number;
  genreIds: number[];
  interests: string[];
  translations: PayloadTranslation[];
}

const LANGS: { value: Lang; label: string }[] = [
  { value: "uz", label: "O‘zbekcha" },
  { value: "ru", label: "Русский" },
  { value: "en", label: "English" },
];

const createEmptyForm = (): StoryForm => ({
  title: "",
  content: "",
  readingTime: "5",
  minAge: "3",
  maxAge: "7",
  pictureUrl: "",
  voiceUrl: "",
  authorId: "",
  genreIdsText: "",
  interestsText: "",
  lang: "uz",
  status: "DRAFT",
});

const splitCommaSeparated = (value: string): string[] =>
  value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);

const isPositiveInteger = (value: string): boolean => {
  if (!value.trim()) return false;

  const number = Number(value);

  return Number.isSafeInteger(number) && number > 0;
};

// Create javobi oddiy son (ID) yoki obyekt bo‘lishi mumkin.
const extractCreatedId = (
  created: number | string | StoryResponse | null | undefined,
): number | string | null => {
  if (created === null || created === undefined) return null;
  if (typeof created === "number" || typeof created === "string") {
    return created;
  }
  return created.id ?? null;
};

const toPayloadTranslation = (item: StoryTranslation): PayloadTranslation => ({
  lang: item.lang,
  title: item.title.trim(),
  content: item.content.trim(),
  ...(item.audioUrl ? { audioUrl: item.audioUrl } : {}),
});

const StoryFormPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const notify = useNotify();

  const isEdit = Boolean(id);

  const story = useApi<StoryResponse>(
    isEdit ? endpoints.stories.detail(id!) : null,
    { enabled: isEdit },
  );

  const [form, setForm] = useState<StoryForm>(createEmptyForm);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSaving, setIsSaving] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [translations, setTranslations] = useState<StoryTranslation[]>([]);

  const requestInFlight = useRef(false);
  const initializedId = useRef<string | null>(null);

  const data = story.data;
  const isBusy = isSaving || isSubmitting;

  useEffect(() => {
    initializedId.current = null;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setForm(createEmptyForm());
    setTranslations([]);
    setErrors({});
  }, [id]);

  useEffect(() => {
    if (!id || !data) return;

    if (String(data.id) !== String(id)) return;
    if (initializedId.current === String(id)) return;

    const existingTranslations = data.translations ?? [];

    const translation =
      existingTranslations.find((item) => item.lang === "uz") ??
      existingTranslations[0];

    setTranslations(existingTranslations);

    setForm({
      title: translation?.title ?? data.title ?? "",
      content: translation?.content ?? "",
      readingTime: String(data.readingTime ?? 5),
      minAge: String(data.minAge ?? 3),
      maxAge: String(data.maxAge ?? 7),
      pictureUrl: data.pictureUrl ?? "",
      voiceUrl: data.voiceUrl ?? "",
      authorId: data.author?.id != null ? String(data.author.id) : "",
      genreIdsText: (data.genres ?? []).map((genre) => genre.id).join(", "),
      interestsText: "", // GET javobida interests qaytmaydi
      lang: translation?.lang ?? "uz",
      status: data.status ?? "DRAFT",
    });

    initializedId.current = String(id);
  }, [id, data]);

  const patch = <K extends keyof StoryForm>(key: K, value: StoryForm[K]) => {
    setForm((prev) => ({
      ...prev,
      [key]: value,
    }));

    setErrors((prev) => {
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  // Til almashtirilganda joriy matnni o‘z tilida saqlab (audioUrl bilan),
  // tanlangan tilning tarjimasini ko‘rsatamiz.
  const changeLanguage = (lang: Lang) => {
    if (lang === form.lang) return;

    const previous = translations.find((item) => item.lang === form.lang);

    const updatedTranslations: StoryTranslation[] = [
      ...translations.filter((item) => item.lang !== form.lang),
      {
        lang: form.lang,
        title: form.title,
        content: form.content,
        audioUrl: previous?.audioUrl ?? null,
      },
    ];

    const target = updatedTranslations.find((item) => item.lang === lang);

    setTranslations(updatedTranslations);

    setForm((prev) => ({
      ...prev,
      lang,
      title: target?.title ?? "",
      content: target?.content ?? "",
    }));

    setErrors({});
  };

  const validate = (): boolean => {
    const next: Record<string, string> = {};

    if (!form.title.trim()) {
      next.title = "Hikoya nomini kiriting";
    }

    if (!form.content.trim()) {
      next.content = "Hikoya matnini kiriting";
    }

    if (!isPositiveInteger(form.readingTime)) {
      next.readingTime = "O‘qish vaqti musbat butun son bo‘lishi kerak";
    }

    if (!isPositiveInteger(form.minAge)) {
      next.minAge = "Minimal yoshni musbat butun son sifatida kiriting";
    }

    if (!isPositiveInteger(form.maxAge)) {
      next.maxAge = "Maksimal yoshni musbat butun son sifatida kiriting";
    }

    if (
      !next.minAge &&
      !next.maxAge &&
      Number(form.minAge) > Number(form.maxAge)
    ) {
      next.maxAge = "Maksimal yosh minimal yoshdan kichik bo‘lishi mumkin emas";
    }

    if (!isPositiveInteger(form.authorId)) {
      next.authorId = "To‘g‘ri muallif ID sini kiriting";
    }

    const genreIds = splitCommaSeparated(form.genreIdsText);

    if (genreIds.some((genreId) => !isPositiveInteger(genreId))) {
      next.genreIdsText =
        "Janr ID lari musbat butun son bo‘lishi kerak. Masalan: 1, 2";
    }

    // Boshqa til tarjimalarida yarim to‘ldirilgan yozuv bo‘lmasin.
    const hasIncompleteTranslation = translations
      .filter((item) => item.lang !== form.lang)
      .some(
        (item) => Boolean(item.title.trim()) !== Boolean(item.content.trim()),
      );

    if (hasIncompleteTranslation) {
      next.translations =
        "Boshqa tillardagi tarjimalarda nom va matnni to‘liq kiriting";
    }

    setErrors(next);

    return Object.keys(next).length === 0;
  };

  const buildPayload = (status: StatusKey): StoryPayload => {
    const existing = translations.find((item) => item.lang === form.lang);

    const currentTranslation = toPayloadTranslation({
      lang: form.lang,
      title: form.title,
      content: form.content,
      audioUrl: existing?.audioUrl ?? null,
    });

    const otherTranslations = translations
      .filter((item) => item.lang !== form.lang)
      .map(toPayloadTranslation)
      .filter((item) => item.title && item.content);

    const payload: StoryPayload = {
      title: form.title.trim(),
      readingTime: Number(form.readingTime),
      minAge: Number(form.minAge),
      maxAge: Number(form.maxAge),
      status,
      pictureUrl: form.pictureUrl.trim() || null,
      authorId: Number(form.authorId),
      genreIds: Array.from(
        new Set(
          splitCommaSeparated(form.genreIdsText).map((item) => Number(item)),
        ),
      ),
      // Doim massiv sifatida yuboriladi (null bo‘lib backendni yiqitmasligi uchun).
      interests: Array.from(new Set(splitCommaSeparated(form.interestsText))),
      translations: [...otherTranslations, currentTranslation],
    };

    if (form.voiceUrl.trim()) {
      payload.voiceUrl = form.voiceUrl.trim();
    }

    return payload;
  };

  const persist = async (
    status: StatusKey,
    saveOnly = false,
  ): Promise<void> => {
    if (requestInFlight.current) return;

    if (!validate()) {
      notify.warning("Maydonlarni to‘g‘ri to‘ldiring");
      return;
    }

    requestInFlight.current = true;

    if (saveOnly) {
      setIsSaving(true);
    } else {
      setIsSubmitting(true);
    }

    try {
      const payload = buildPayload(status);

      if (isEdit) {
        // Backend edit (PATCH) faqat shu maydonlarni qabul qiladi.
        await api.patch<unknown>(endpoints.stories.update(id!), {
          status: payload.status,
          readingTime: payload.readingTime,
          translations: payload.translations,
        });

        setForm((prev) => ({
          ...prev,
          status,
        }));

        setTranslations(payload.translations);

        notify.success(saveOnly ? "O‘zgarishlar saqlandi" : "Hikoya saqlandi");

        if (saveOnly) {
          void story.refetch();
        } else {
          navigate("/dashboard/stories");
        }
      } else {
        const created = await api.post<number | string | StoryResponse | null>(
          endpoints.stories.create,
          payload,
        );

        const createdId = extractCreatedId(created);

        notify.success("Hikoya yaratildi");

        // ID kelmasa, noto‘g‘ri URLga o‘tmaymiz.
        if (saveOnly && createdId !== null) {
          navigate(`/dashboard/stories/${createdId}/edit`, {
            replace: true,
          });
        } else {
          navigate("/dashboard/stories", {
            replace: true,
          });
        }
      }
    } catch (err) {
      notify.error(getErrorMessage(err));
    } finally {
      requestInFlight.current = false;
      setIsSaving(false);
      setIsSubmitting(false);
    }
  };

  return (
    <div>
      <PageHeader
        title={isEdit ? "Hikoya tahrirlash" : "Yangi hikoya"}
        subtitle={
          isEdit ? "Hikoya ma’lumotlarini tahrirlash" : "Yangi material"
        }
        back={{
          label: "Hikoyalar",
          onClick: () => navigate("/dashboard/stories"),
        }}
        badge={<StatusTag status={form.status} />}
      />

      <StateMessage
        isLoading={isEdit && story.isLoading}
        error={isEdit ? story.error : null}
        onRetry={() => void story.refetch()}
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void persist(form.status);
          }}
        >
          <fieldset
            disabled={isBusy}
            className="grid min-w-0 grid-cols-1 gap-4 border-0 p-0 lg:grid-cols-[1fr_300px]"
          >
            <div className="space-y-4">
              <section className="panel p-5">
                <h3 className="mb-4 text-[14px] font-semibold text-ink">
                  Hikoya ma’lumotlari
                </h3>

                <Field label="Nomi" required error={errors.title}>
                  <TextInput
                    value={form.title}
                    invalid={Boolean(errors.title)}
                    onChange={(e) => patch("title", e.target.value)}
                    placeholder="Hikoya nomini kiriting"
                  />
                </Field>

                <Field
                  label="Hikoya matni"
                  className="mt-4"
                  required
                  error={errors.content}
                >
                  <TextArea
                    rows={14}
                    value={form.content}
                    invalid={Boolean(errors.content)}
                    onChange={(e) => patch("content", e.target.value)}
                    placeholder="Hikoya matnini kiriting"
                  />
                </Field>
              </section>

              <section className="panel p-5">
                <h3 className="mb-4 text-[14px] font-semibold text-ink">
                  Tarjima tili
                </h3>

                <Field label="Til" error={errors.translations}>
                  <SelectInput
                    value={form.lang}
                    onChange={(e) => changeLanguage(e.target.value as Lang)}
                  >
                    {LANGS.map(({ value, label }) => (
                      <option key={value} value={value}>
                        {label}
                      </option>
                    ))}
                  </SelectInput>
                </Field>

                <p className="mt-3 text-[12px] text-muted">
                  Har bir til uchun nom va hikoya matnini alohida kiriting.
                </p>
              </section>

              <section className="panel p-5">
                <h3 className="mb-4 text-[14px] font-semibold text-ink">
                  Qo‘shimcha ma’lumotlar
                </h3>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <Field
                    label="O‘qish vaqti (daqiqa)"
                    required
                    error={errors.readingTime}
                  >
                    <TextInput
                      type="number"
                      min={1}
                      step={1}
                      value={form.readingTime}
                      invalid={Boolean(errors.readingTime)}
                      onChange={(e) => patch("readingTime", e.target.value)}
                    />
                  </Field>

                  <Field label="Muallif ID" required error={errors.authorId}>
                    <TextInput
                      type="number"
                      min={1}
                      step={1}
                      value={form.authorId}
                      invalid={Boolean(errors.authorId)}
                      onChange={(e) => patch("authorId", e.target.value)}
                      placeholder="Masalan: 1"
                    />
                  </Field>
                </div>

                <Field
                  label="Janr ID lari"
                  className="mt-4"
                  error={errors.genreIdsText}
                >
                  <TextInput
                    value={form.genreIdsText}
                    invalid={Boolean(errors.genreIdsText)}
                    onChange={(e) => patch("genreIdsText", e.target.value)}
                    placeholder="Masalan: 1, 2"
                  />

                  <p className="mt-1 text-[12px] text-muted">
                    Backenddagi mavjud janr ID larini vergul bilan ajrating.
                  </p>
                </Field>

                <Field label="Qiziqishlar" className="mt-4">
                  <TextInput
                    value={form.interestsText}
                    onChange={(e) => patch("interestsText", e.target.value)}
                    placeholder="Masalan: space, kindness"
                  />

                  <p className="mt-1 text-[12px] text-muted">
                    Qiymatlarni vergul bilan ajrating.
                  </p>
                </Field>
              </section>
            </div>

            <aside className="space-y-4">
              <FileCard
                title="Asosiy rasm"
                kind="image"
                value={form.pictureUrl}
                onChange={(url) => patch("pictureUrl", url ?? "")}
                caption="Hikoya uchun rasm"
              />

              <section className="panel p-5">
                <h3 className="mb-4 text-[14px] font-semibold text-ink">
                  Yosh oralig‘i va holat
                </h3>

                <div className="space-y-4">
                  <Field label="Minimal yosh" required error={errors.minAge}>
                    <TextInput
                      type="number"
                      min={1}
                      step={1}
                      value={form.minAge}
                      invalid={Boolean(errors.minAge)}
                      onChange={(e) => patch("minAge", e.target.value)}
                      placeholder="Masalan: 3"
                    />
                  </Field>

                  <Field label="Maksimal yosh" required error={errors.maxAge}>
                    <TextInput
                      type="number"
                      min={form.minAge || 1}
                      step={1}
                      value={form.maxAge}
                      invalid={Boolean(errors.maxAge)}
                      onChange={(e) => patch("maxAge", e.target.value)}
                      placeholder="Masalan: 7"
                    />
                  </Field>

                  <Field label="Holat">
                    <SelectInput
                      value={form.status}
                      onChange={(e) =>
                        patch("status", e.target.value as StatusKey)
                      }
                    >
                      {STATUS_OPTIONS.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </SelectInput>
                  </Field>
                </div>

                <p className="mt-4 flex items-start gap-2 rounded-field bg-brand-soft/60 px-3 py-2.5 text-[12px] text-brand">
                  <Info className="mt-0.5 size-3.5 shrink-0" />
                  Maksimal yosh minimal yoshdan kichik bo‘lishi mumkin emas.
                </p>
              </section>
            </aside>

            <div className="lg:col-span-2">
              <FormFooter
                onCancel={() => navigate("/dashboard/stories")}
                onSave={() => void persist(form.status, true)}
                onSubmit={() => void persist(form.status)}
                isSaving={isSaving}
                isSubmitting={isSubmitting}
              />
            </div>
          </fieldset>
        </form>
      </StateMessage>
    </div>
  );
};

export default StoryFormPage;
