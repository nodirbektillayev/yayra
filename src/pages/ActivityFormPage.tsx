import { SelectInput, TextArea, TextInput } from "@/components/form/Controls";
import Field from "@/components/form/Field";
import FileCard from "@/components/form/FileCard";
import StepEditor, { type Step } from "@/components/form/StepEditor";
import PageHeader from "@/components/ui/PageHeader";
import StateMessage from "@/components/ui/StateMessage";
import StatusTag from "@/components/ui/StatusTag";
import { STATUS_OPTIONS, type StatusKey } from "@/config/status";
import { endpoints } from "@/config/endpoints";
import { useApi } from "@/hooks/useApi";
import { useNotify } from "@/hooks/useNotify";
import { api, getErrorMessage } from "@/lib/api";
import { Info } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import type { Activity } from "@/types/api";
import { formatLongDate } from "@/utils/formatters";

interface ActivityForm {
  name: string;
  originalName: string;
  content: string;
  type: "INDOOR" | "OUTDOOR";
  difficultyLevel: string;
  neededTime: number;
  minAge: number;
  maxAge: number;
  materials: string;
  categoryId: number | null;
  pictureUrl: string;
  audioUrl: string;
  status: StatusKey;
}

interface RawTranslation {
  lang?: string;
  name?: string;
  content?: string;
  steps?: string[];
  difficultyLevel?: string;
  materials?: string[];
}

interface RawActivity {
  id?: number | string;
  name?: string;
  originalName?: string;
  content?: string;
  type?: "INDOOR" | "OUTDOOR";
  difficultyLevel?: string;
  neededTime?: number;
  minAge?: number;
  maxAge?: number;
  materials?: string[];
  steps?: string[];
  categoryId?: number | null;
  category?: { id?: number } | null;
  pictureUrl?: string | null;
  audioUrl?: string | null;
  status?: string;
  deleted?: boolean;
  createdAt?: string;
  translations?: RawTranslation[];
}

const DURATIONS = [5, 10, 15, 20, 25, 30, 45, 60, 90, 120];
const DIFFICULTIES = ["Oson", "O'rta", "Qiyin"];
const CATEGORIES = ["Ijodkorlik", "Mantiq", "Nozik motorika", "Ilmiy izlanish"];

const DIFFICULTY_TO_API: Record<string, string> = {
  Oson: "EASY",
  "O'rta": "MEDIUM",
  Qiyin: "HARD",
};

const DIFFICULTY_FROM_API: Record<string, string> = {
  EASY: "Oson",
  MEDIUM: "O'rta",
  HARD: "Qiyin",
};

const VALID_STATUSES: StatusKey[] = ["DRAFT", "REVIEW", "PUBLISHED"];

const emptyStep = (): Step => ({ id: "1", text: "", fileName: null });

const emptyForm: ActivityForm = {
  name: "",
  originalName: "",
  content: "",
  type: "INDOOR",
  difficultyLevel: "Oson",
  neededTime: 15,
  minAge: 3,
  maxAge: 4,
  materials: "",
  categoryId: null,
  pictureUrl: "",
  audioUrl: "",
  status: "DRAFT",
};

function pickTranslation(raw: RawActivity): RawTranslation | undefined {
  return (
    raw.translations?.find((t) => t.lang === "uz") ?? raw.translations?.[0]
  );
}

function fromActivity(item: Activity): ActivityForm {
  const raw = item as unknown as RawActivity;
  const t = pickTranslation(raw);

  const difficulty = (t?.difficultyLevel ?? raw.difficultyLevel ?? "")
    .toString()
    .toUpperCase();

  const rawStatus = (raw.status ?? "").toUpperCase() as StatusKey;
  const status: StatusKey = VALID_STATUSES.includes(rawStatus)
    ? rawStatus
    : raw.deleted
      ? "DRAFT"
      : "PUBLISHED";

  return {
    name: t?.name ?? raw.name ?? "",
    originalName: raw.originalName ?? "",
    content: t?.content ?? raw.content ?? "",
    type: raw.type ?? "INDOOR",
    difficultyLevel: DIFFICULTY_FROM_API[difficulty] ?? "Oson",
    neededTime: raw.neededTime ?? 15,
    minAge: raw.minAge ?? 3,
    maxAge: raw.maxAge ?? 4,
    materials: (t?.materials ?? raw.materials ?? []).join(", "),
    categoryId: raw.categoryId ?? raw.category?.id ?? null,
    pictureUrl: raw.pictureUrl ?? "",
    audioUrl: raw.audioUrl ?? "",
    status,
  };
}

function stepsFromActivity(item: Activity): Step[] {
  const raw = item as unknown as RawActivity;
  const list = pickTranslation(raw)?.steps ?? raw.steps ?? [];
  return list.length
    ? list.map((text, index) => ({
        id: String(index + 1),
        text,
        fileName: null,
      }))
    : [emptyStep()];
}

const ActivityFormPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const notify = useNotify();
  const isEdit = Boolean(id);

  const {
    data: activity,
    isLoading,
    error,
    refetch,
  } = useApi<Activity>(isEdit ? endpoints.activities.detail(id!) : null, {
    enabled: isEdit,
  });

  const [form, setForm] = useState<ActivityForm>(emptyForm);
  const [steps, setSteps] = useState<Step[]>([emptyStep()]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [lang, setLang] = useState("uz");

  const initialRef = useRef<ActivityForm | null>(null);

  useEffect(() => {
    if (!isEdit || !activity) return;
    const loaded = fromActivity(activity);
    initialRef.current = loaded;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setForm(loaded);
    setSteps(stepsFromActivity(activity));
    setLang(pickTranslation(activity as unknown as RawActivity)?.lang ?? "uz");
  }, [isEdit, activity]);

  const patch = <K extends keyof ActivityForm>(
    key: K,
    value: ActivityForm[K],
  ) => setForm((prev) => ({ ...prev, [key]: value }));

  const validate = () => {
    const next: Record<string, string> = {};
    if (!form.name.trim()) next.name = "Nomini kiriting";
    if (!form.content.trim()) next.content = "Tavsifni kiriting";
    if (
      !Number.isFinite(form.minAge) ||
      !Number.isFinite(form.maxAge) ||
      form.minAge < 0 ||
      form.maxAge < 0
    ) {
      next.age = "Yoshni to‘g‘ri kiriting";
    } else if (form.minAge > form.maxAge) {
      next.age = "Min yosh max yoshdan katta bo‘lmasligi kerak";
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const buildPayload = (status: StatusKey) => {
    const materialsList = form.materials
      .split(",")
      .map((m) => m.trim())
      .filter(Boolean);

    const stepsList = steps.map((s) => s.text.trim()).filter(Boolean);

    return {
      originalName: form.originalName.trim() || form.name.trim(),
      neededTime: Number(form.neededTime) || 0,
      minAge: Number(form.minAge) || 0,
      maxAge: Number(form.maxAge) || 0,
      type: form.type,
      status,

      ...(form.pictureUrl ? { pictureUrl: form.pictureUrl } : {}),
      ...(form.audioUrl ? { audioUrl: form.audioUrl } : {}),
      ...(form.categoryId ? { categoryId: form.categoryId } : {}),
      translations: [
        {
          lang,
          name: form.name.trim(),
          content: form.content.trim(),
          steps: stepsList,
          difficultyLevel: DIFFICULTY_TO_API[form.difficultyLevel] || "EASY",
          materials: materialsList,
          msg: "",
        },
      ],
    };
  };

  /** PATCH: status + translations doim, qolganlari faqat o'zgargan bo'lsa. */
  const buildPatchPayload = (status: StatusKey) => {
    const full = buildPayload(status) as Record<string, unknown>;
    const diff: Record<string, unknown> = {
      status,
      translations: full.translations,
    };
    const initial = initialRef.current;
    const keys = [
      "originalName",
      "neededTime",
      "minAge",
      "maxAge",
      "type",
      "pictureUrl",
      "audioUrl",
      "categoryId",
    ] as const;
    for (const key of keys) {
      if (initial && form[key] !== initial[key] && key in full) {
        diff[key] = full[key];
      }
    }
    return diff;
  };

  const persist = async () => {
    if (!validate()) {
      notify.warning("Majburiy maydonlarni to‘ldiring");
      return;
    }

    setIsSubmitting(true);
    try {
      if (isEdit) {
        await api.patch<Activity>(
          endpoints.activities.update(id!),
          buildPatchPayload(form.status),
        );
        notify.success("Tekshiruvga yuborildi");
      } else {
        await api.post<Activity>(
          endpoints.activities.create,
          buildPayload("DRAFT"),
        );
        notify.success("Saqlandi");
      }
      navigate("/dashboard/activities");
    } catch (err) {
      console.error("Activity saqlashda xato:", err, buildPayload("REVIEW"));
      notify.error(getErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  const createdAtRaw = (activity as unknown as RawActivity | null)?.createdAt;
  const createdAtLabel = activity
    ? `Qo‘shilgan: ${formatLongDate(createdAtRaw ?? new Date().toISOString())}`
    : "Yangi material";

  return (
    <div>
      <PageHeader
        title={isEdit ? "Activity tahrirlash" : "Yangi activity"}
        subtitle={createdAtLabel}
        back={{
          label: "Activities ro‘yxati",
          onClick: () => navigate("/dashboard/activities"),
        }}
        badge={<StatusTag status={form.status} />}
      />

      <StateMessage
        isLoading={isEdit && isLoading}
        error={error}
        onRetry={() => void refetch()}
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void persist();
          }}
          className="grid grid-cols-1 gap-4 lg:grid-cols-[1fr_300px]"
        >
          <div className="space-y-4">
            <section className="panel p-5">
              <h3 className="mb-4 text-[14px] font-semibold text-ink">
                Activity ma’lumotlari
              </h3>

              <Field
                label="Nomi"
                required
                error={errors.name}
                hint="Masalan: O‘ng‘ozdan gullar"
              >
                <TextInput
                  value={form.name}
                  invalid={Boolean(errors.name)}
                  onChange={(e) => patch("name", e.target.value)}
                />
              </Field>

              <Field
                label="Tavsif"
                className="mt-4"
                required
                error={errors.content}
              >
                <TextArea
                  rows={4}
                  value={form.content}
                  invalid={Boolean(errors.content)}
                  onChange={(e) => patch("content", e.target.value)}
                />
              </Field>

              <Field
                label="Materiallar"
                className="mt-4"
                hint="Vergul bilan ajratib kiriting"
              >
                <TextInput
                  value={form.materials}
                  placeholder="Akvarel qog‘ozi, bo‘yoqlar, mo‘yqalam"
                  onChange={(e) => patch("materials", e.target.value)}
                />
              </Field>
            </section>

            <StepEditor steps={steps} onChange={setSteps} />

            <section className="panel p-5">
              <h3 className="text-[14px] font-semibold text-ink">
                Xarakterli eslatma
              </h3>
              <TextArea
                rows={3}
                className="mt-3"
                defaultValue="Ochiq manbadagi dasturlarda faqat royalty-free rasmlardan foydalaning. Yaratilgan ilhom faoliyat natijasini o‘z ichiga oladi."
              />
            </section>
          </div>

          <aside className="space-y-4">
            <FileCard
              title="Fayllar"
              kind="image"
              value={form.pictureUrl}
              onChange={(downloadUrl) => patch("pictureUrl", downloadUrl ?? "")}
              caption="Barcha materiallar"
            />

            <FileCard
              kind="audio"
              title="Audio fayl"
              value={form.audioUrl}
              onChange={(downloadUrl) => patch("audioUrl", downloadUrl ?? "")}
            />

            <section className="panel p-5">
              <h3 className="mb-4 text-[14px] font-semibold text-ink">
                Tasnif va holat
              </h3>

              <div className="space-y-4">
                <Field label="Yosh oralig‘i" required error={errors.age}>
                  <div className="grid grid-cols-2 gap-2">
                    <TextInput
                      type="number"
                      min={0}
                      max={18}
                      placeholder="Min"
                      value={form.minAge}
                      invalid={Boolean(errors.age)}
                      onChange={(e) => patch("minAge", Number(e.target.value))}
                    />
                    <TextInput
                      type="number"
                      min={0}
                      max={18}
                      placeholder="Max"
                      value={form.maxAge}
                      invalid={Boolean(errors.age)}
                      onChange={(e) => patch("maxAge", Number(e.target.value))}
                    />
                  </div>
                </Field>

                <Field label="Davomiylik">
                  <SelectInput
                    value={form.neededTime}
                    onChange={(e) =>
                      patch("neededTime", Number(e.target.value))
                    }
                  >
                    {DURATIONS.map((minute) => (
                      <option key={minute} value={minute}>
                        {minute} daqiqa
                      </option>
                    ))}
                  </SelectInput>
                </Field>

                <Field label="Qiyinlik">
                  <SelectInput
                    value={form.difficultyLevel}
                    onChange={(e) => patch("difficultyLevel", e.target.value)}
                  >
                    {DIFFICULTIES.map((level) => (
                      <option key={level} value={level}>
                        {level}
                      </option>
                    ))}
                  </SelectInput>
                </Field>

                <Field label="Tip">
                  <SelectInput
                    value={form.type}
                    onChange={(e) =>
                      patch("type", e.target.value as ActivityForm["type"])
                    }
                  >
                    <option value="INDOOR">Uyda</option>
                    <option value="OUTDOOR">Tashqarida</option>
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
                    {CATEGORIES.map((name, index) => (
                      <option key={name} value={index + 1}>
                        {name}
                      </option>
                    ))}
                  </SelectInput>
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
                {isEdit
                  ? "Tasdiqlash va yuborish bosilsa, activity tekshiruvga yuboriladi."
                  : "Saqlash bosilsa, activity qoralama sifatida saqlanadi."}
              </p>
            </section>
          </aside>

          <div className="lg:col-span-2">
            <div className="flex items-center justify-end gap-3 border-t border-line pt-4">
              <button
                type="button"
                onClick={() => navigate("/dashboard/activities")}
                disabled={isSubmitting}
                className="cursor-pointer rounded-field border border-line px-4 py-2 text-[13px] text-body transition hover:bg-line-soft disabled:cursor-not-allowed disabled:opacity-60"
              >
                Bekor qilish
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="cursor-pointer rounded-field bg-brand px-4 py-2 text-[13px] font-medium text-white transition hover:bg-brand-hover disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSubmitting
                  ? "Yuborilmoqda..."
                  : isEdit
                    ? "Tasdiqlash va yuborish"
                    : "Saqlash"}
              </button>
            </div>
          </div>
        </form>
      </StateMessage>
    </div>
  );
};

export default ActivityFormPage;
