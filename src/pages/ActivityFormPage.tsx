import { SelectInput, TextArea, TextInput } from "@/components/form/Controls";
import Field from "@/components/form/Field";
import FileCard from "@/components/form/FileCard";
import FormFooter from "@/components/form/FormFooter";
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
import { useCallback, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import type { Activity } from "@/types/api";
import { formatLongDate, normalizeText } from "@/utils/formatters";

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

const AGE_RANGES = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16];
const DURATIONS = [5, 10, 15, 20, 25, 30, 45, 60, 90, 120];
const DIFFICULTIES = ["Oson", "O'rta", "Qiyin"];
const CATEGORIES = ["Ijodkorlik", "Mantiq", "Nozik motorika", "Ilmiy izlanish"];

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

function fromActivity(item: Activity): ActivityForm {
  return {
    name: item.name,
    originalName: item.originalName,
    content: item.content,
    type: item.type,
    difficultyLevel: normalizeText(item.difficultyLevel),
    neededTime: item.neededTime,
    minAge: item.minAge,
    maxAge: item.maxAge,
    materials: item.materials.join(", "),
    categoryId: item.categoryId ?? null,
    pictureUrl: item.pictureUrl ?? "",
    audioUrl: "",
    status: item.deleted ? "DRAFT" : "PUBLISHED",
  };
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
    setData,
  } = useApi<Activity>(isEdit ? endpoints.activities.detail(id!) : null, {
    enabled: isEdit,
  });

  const [form, setForm] = useState<ActivityForm>(emptyForm);
  const [steps, setSteps] = useState<Step[]>([
    { id: "1", text: "", fileName: null },
  ]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSaving, setIsSaving] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loadedId, setLoadedId] = useState<string | null>(null);

  if (isEdit && activity && loadedId !== String(activity.id)) {
    setLoadedId(String(activity.id));
    setForm(fromActivity(activity));
    setSteps(
      activity.steps?.length
        ? activity.steps.map((text, index) => ({
            id: String(index + 1),
            text,
            fileName: null,
          }))
        : [{ id: "1", text: "", fileName: null }],
    );
  }

  const patch = <K extends keyof ActivityForm>(
    key: K,
    value: ActivityForm[K],
  ) => setForm((prev) => ({ ...prev, [key]: value }));

  const validate = useCallback(() => {
    const next: Record<string, string> = {};
    if (!form.name.trim()) next.name = "Nomini kiriting";
    if (!form.content.trim()) next.content = "Tavsifni kiriting";
    setErrors(next);
    return Object.keys(next).length === 0;
  }, [form.content, form.name]);

  const DIFFICULTY_MAP: Record<string, string> = {
    Oson: "EASY",
    "O'rta": "MEDIUM",
    Qiyin: "HARD",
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
      pictureUrl: form.pictureUrl,
      categoryId: form.categoryId,

      audioUrl: form.audioUrl,
      translations: [
        {
          lang: "uz",
          name: form.name.trim(),
          content: form.content.trim(),
          steps: stepsList,
          difficultyLevel: DIFFICULTY_MAP[form.difficultyLevel] || "EASY",
          materials: materialsList,
          msg: "",
        },
      ],
    };
  };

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
        const updated = await api.put<Activity>(
          endpoints.activities.update(id!),
          payload,
        );
        setData(updated ?? activity ?? null);
        if (silent) notify.success("O‘zgarishlar saqlandi");
      } else {
        const created = await api.post<Activity>(
          endpoints.activities.create,
          payload,
        );
        notify.success("Yaratildi");
        navigate(`/dashboard/activities/${created?.id ?? ""}/edit`, {
          replace: true,
        });
        return;
      }

      void refetch();
      if (!silent) {
        notify.success("Tekshiruvga yuborildi");
        navigate("/dashboard/activities");
      }
    } catch (err) {
      notify.error(getErrorMessage(err));
    } finally {
      setIsSaving(false);
      setIsSubmitting(false);
    }
  };

  const createdAtLabel = activity
    ? `Qo‘shilgan: ${formatLongDate(new Date().toISOString())}`
    : "Yangi material";

  return (
    <div>
      <PageHeader
        title={isEdit ? "Activity tahrirlash" : "Yangi activity"}
        subtitle={createdAtLabel}
        back={{
          label: "Activities joylashuvi",
          onClick: () => navigate("/dashboard/activities"),
        }}
        badge={<StatusTag status={form.status} />}
      />

      <StateMessage
        isLoading={isLoading}
        error={error}
        onRetry={() => void refetch()}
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
                label="Material usullari"
                className="mt-4"
                hint="Vergulli ajratib, qo‘shib qo‘ying"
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
                defaultValue="Ochiq Extil dasturlar faqat royalty-free rasmlarda foydalanish. Yaratilgan ilhomlanish o‘z ichiga oladi faoliyat natijasi."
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

                <Field label="Davomiylig">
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

                <Field label="Sati">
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
                    <option value="INDOOR">Uyda joy</option>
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
                Hozircha o‘zgartirish nashrni vazifasi bajariladi.
              </p>
            </section>
          </aside>

          <div className="lg:col-span-2">
            <FormFooter
              onCancel={() => navigate("/dashboard/activities")}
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

export default ActivityFormPage;
