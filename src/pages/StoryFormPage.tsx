import {
  CheckList,
  RadioCards,
  SelectInput,
  TextArea,
  TextInput,
} from "@/components/form/Controls";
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
import { Info } from "lucide-react";
import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import type { Activity, Lang, Story } from "@/types/api";
import { formatLongDate, getTranslation } from "@/utils/formatters";

interface StoryForm {
  name: string;
  content: string;
  minAge: number;
  maxAge: number;
  categoryId: number | null;
  pictureUrl: string;
  audioUrl: string;
  activityId: number | null;
  lang: Lang;
  status: StatusKey;
}

const AGE_RANGES = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16];

const THEMES = [
  "Hayvonlar",
  "Sarguzasht",
  "Izoh",
  "Qizil",
  "Sariq",
  "Yashil",
  "Ko‘k",
];

const CATEGORY_LABELS = [
  "Ilm-fan va kashfiyot",
  "Sanʼat va hunarmandchilik",
  "Sezgi va harakat",
  "Tabiatni o‘rganish",
];

const LANGS: { value: Lang; label: string }[] = [
  { value: "uz", label: "O‘zbekcha" },
  { value: "ru", label: "Русский" },
  { value: "en", label: "English" },
];

const emptyForm: StoryForm = {
  name: "",
  content: "",
  minAge: 3,
  maxAge: 4,
  categoryId: null,
  pictureUrl: "",
  audioUrl: "",
  activityId: null,
  lang: "uz",
  status: "PUBLISHED",
};

const StoryFormPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const notify = useNotify();
  const isEdit = Boolean(id);

  const story = useApi<Story>(isEdit ? endpoints.stories.detail(id!) : null, {
    enabled: isEdit,
  });
  const activities = useApi<Activity[]>(endpoints.activities.list);

  const [form, setForm] = useState<StoryForm>(emptyForm);
  const [themes, setThemes] = useState<string[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSaving, setIsSaving] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loadedId, setLoadedId] = useState<string | null>(null);

  const data = story.data;

  if (isEdit && data && loadedId !== String(data.id)) {
    setLoadedId(String(data.id));
    const translation = getTranslation(data.translations, "uz");
    setForm({
      name: translation?.title ?? data.title,
      content: translation?.content ?? "",
      minAge: data.minAge,
      maxAge: data.maxAge,
      categoryId: null,
      pictureUrl: data.pictureUrl ?? "",
      audioUrl: "",
      activityId: null,
      lang: "uz",
      status: "PUBLISHED",
    });
  }

  const patch = <K extends keyof StoryForm>(key: K, value: StoryForm[K]) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  const validate = () => {
    const next: Record<string, string> = {};
    if (!form.name.trim()) next.name = "Nomini kiriting";
    if (!form.content.trim()) next.content = "Hikoya matnini kiriting";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const buildPayload = (status: StatusKey) => ({
    title: form.name.trim(),
    minAge: Number(form.minAge) || 0,
    maxAge: Number(form.maxAge) || 0,
    pictureUrl: form.pictureUrl || null,
    audioUrl: form.audioUrl || null,
    categoryId: form.categoryId,
    activityId: form.activityId,
    themes,
    deleted: status === "DRAFT",
    status,
    translations: [
      {
        lang: form.lang,
        title: form.name.trim(),
        content: form.content.trim(),
      },
    ],
  });

  const persist = async (status: StatusKey, silent = false) => {
    if (!validate()) {
      notify.warning("Majburiy maydonlarni to‘ldiring");
      return;
    }

    if (silent) setIsSaving(true);
    else setIsSubmitting(true);

    try {
      const payload = buildPayload(status);

      if (isEdit) {
        const updated = await api.put<Story>(
          endpoints.stories.update(id!),
          payload,
        );
        story.setData(updated ?? data ?? null);
        if (silent) notify.success("O‘zgarishlar saqlandi");
      } else {
        const created = await api.post<Story>(
          endpoints.stories.create,
          payload,
        );
        notify.success("Yaratildi");
        navigate(`/dashboard/stories/${created?.id ?? ""}`, {
          replace: true,
        });
        return;
      }

      void story.refetch();
      if (!silent) {
        notify.success("Tekshiruvga yuborildi");
        navigate("/dashboard/stories");
      }
    } catch (err) {
      notify.error(getErrorMessage(err));
    } finally {
      setIsSaving(false);
      setIsSubmitting(false);
    }
  };

  const activityOptions = (activities.data ?? []).filter(
    (item, index, list) =>
      list.findIndex((other) => other.id === item.id) === index,
  );

  return (
    <div>
      <PageHeader
        title={isEdit ? "Hikoya tahrirlash" : "Yangi hikoya"}
        subtitle={
          data
            ? `Qo‘shilgan: ${formatLongDate(new Date().toISOString())}`
            : "Yangi material"
        }
        back={{
          label: "Hikoyalar joylashuvi",
          onClick: () => navigate("/dashboard/stories"),
        }}
        badge={<StatusTag status={form.status} />}
      />

      <StateMessage
        isLoading={story.isLoading}
        error={story.error}
        onRetry={() => void story.refetch()}
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void persist("PUBLISHED");
          }}
          className="grid grid-cols-1 gap-4 lg:grid-cols-[1fr_300px]"
        >
          <div className="space-y-4">
            <section className="panel p-5">
              <h3 className="mb-4 text-[14px] font-semibold text-ink">
                Hikoya ma’lumotlari
              </h3>

              <Field label="Nomi" required error={errors.name}>
                <TextInput
                  value={form.name}
                  invalid={Boolean(errors.name)}
                  onChange={(e) => patch("name", e.target.value)}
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
                />
              </Field>

              <div className="mt-4 border-t border-line-soft pt-4">
                <p className="text-[13px] font-medium text-body">
                  Matnda ko‘rsatish
                </p>
                <label className="mt-2 inline-flex cursor-pointer items-center gap-2 text-[13px] text-body">
                  <input
                    type="checkbox"
                    defaultChecked
                    className="size-4 accent-brand"
                  />
                  HTML teglari
                </label>
              </div>
            </section>

            <section className="panel p-5">
              <h3 className="text-[14px] font-semibold text-ink">
                Biriktirilgan activity
              </h3>
              <p className="mt-1 mb-3 text-[12px] text-muted">
                Hikoyaga mos keladigan faol activityni tanlang
              </p>
              <Field label="">
                <SelectInput
                  value={form.activityId ?? ""}
                  onChange={(e) =>
                    patch(
                      "activityId",
                      e.target.value ? Number(e.target.value) : null,
                    )
                  }
                >
                  <option value="">Activity tanlanmagan</option>
                  {activityOptions.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name} — {item.minAge}–{item.maxAge} yosh
                    </option>
                  ))}
                </SelectInput>
              </Field>
            </section>

            <section className="panel p-5">
              <h3 className="mb-3 text-[14px] font-semibold text-ink">
                Matn turi
              </h3>
              <Field label="" className="mb-3">
                <SelectInput
                  value={form.lang}
                  onChange={(e) => patch("lang", e.target.value as Lang)}
                >
                  {LANGS.map(({ value, label }) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </SelectInput>
              </Field>
              <RadioCards
                name="story-lang"
                value={form.lang}
                onChange={(lang) => patch("lang", lang)}
                options={LANGS.map(({ value, label }) => ({
                  value,
                  label,
                }))}
              />
            </section>
          </div>

          <aside className="space-y-4">
            <FileCard
              title="Fayllar"
              kind="image"
              value={form.pictureUrl}
              onChange={(url) => patch("pictureUrl", url ?? "")}
              caption="Asosiy rasm"
            />

            <FileCard
              kind="audio"
              title="Audio fayl"
              value={form.audioUrl}
              onChange={(url) => patch("audioUrl", url ?? "")}
            />

            <section className="panel p-5">
              <h3 className="mb-4 text-[14px] font-semibold text-ink">
                Tasnif va holat
              </h3>

              <div className="space-y-4">
                <Field label="Yosh">
                  <SelectInput
                    value={form.minAge}
                    onChange={(e) => patch("minAge", Number(e.target.value))}
                  >
                    {AGE_RANGES.map((age) => (
                      <option key={age} value={age}>
                        {age}–{form.maxAge} yosh
                      </option>
                    ))}
                  </SelectInput>
                </Field>

                <Field label="Kategoriya">
                  <SelectInput
                    value={form.categoryId ?? ""}
                    onChange={(e) =>
                      patch(
                        "categoryId",
                        e.target.value ? Number(e.target.value) : null,
                      )
                    }
                  >
                    <option value="">Tanlanmagan</option>
                    {CATEGORY_LABELS.map((name, index) => (
                      <option key={name} value={index + 1}>
                        {name}
                      </option>
                    ))}
                  </SelectInput>
                </Field>

                <Field label="O‘quv yoshligi">
                  <CheckList
                    options={THEMES}
                    value={themes}
                    onChange={setThemes}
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
                O‘zgarishlar saqlangandan keyin ko‘rinadi.
              </p>
            </section>
          </aside>

          <div className="lg:col-span-2">
            <FormFooter
              onCancel={() => navigate("/dashboard/stories")}
              onSave={() => void persist("DRAFT", true)}
              onSubmit={() => void persist("REVIEW")}
              isSaving={isSaving}
              isSubmitting={isSubmitting}
            />
          </div>
        </form>
      </StateMessage>
    </div>
  );
};

export default StoryFormPage;
