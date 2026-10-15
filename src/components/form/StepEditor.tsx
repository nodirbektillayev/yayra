import Field from "@/components/form/Field";
import { TextArea } from "@/components/form/Controls";
import { Paperclip, Plus, Trash2 } from "lucide-react";

export interface Step {
  id: string;
  text: string;
  fileName?: string | null;
}

interface StepEditorProps {
  steps: Step[];
  onChange: (steps: Step[]) => void;
}

/** Activity qadamlarini tahrirlash (1-qadam, 2-qadam, ...). */
export default function StepEditor({ steps, onChange }: StepEditorProps) {
  const update = (id: string, text: string) =>
    onChange(steps.map((s) => (s.id === id ? { ...s, text } : s)));

  const remove = (id: string) =>
    onChange(steps.filter((s) => s.id !== id));

  const add = () =>
    onChange([
      ...steps,
      { id: crypto.randomUUID(), text: "", fileName: null },
    ]);

  const attach = (id: string, fileName: string) =>
    onChange(steps.map((s) => (s.id === id ? { ...s, fileName } : s)));

  return (
    <section className="panel p-5">
      <h3 className="text-[14px] font-semibold text-ink">Qadamlar</h3>
      <p className="mt-1 mb-4 text-[12px] text-muted">
        Masalab ketma-ket rasmlarni yig‘ishdan oldin yuvishni unutmang.
        Bolalar bilan birga o‘tkazishni tavsiya qilamiz.
      </p>

      <div className="space-y-3">
        {steps.map((step, index) => (
          <div key={step.id} className="rounded-field border border-line p-3">
            <div className="flex items-start gap-2">
              <p className="mt-2 w-14 shrink-0 text-[12px] font-medium text-muted">
                {index + 1}-qadam
              </p>

              <div className="min-w-0 flex-1">
                <Field label="">
                  <TextArea
                    rows={2}
                    value={step.text}
                    placeholder={`${index + 1}-qadam matnini kiriting`}
                    onChange={(e) => update(step.id, e.target.value)}
                  />
                </Field>

                <label className="mt-2 inline-flex cursor-pointer items-center gap-1.5 text-[12px] text-brand">
                  <Paperclip className="size-3.5" />
                  Fayl biriktirish
                  <input
                    type="file"
                    className="hidden"
                    onChange={(e) =>
                      attach(step.id, e.target.files?.[0]?.name ?? "")
                    }
                  />
                </label>

                {step.fileName && (
                  <p className="mt-1.5 truncate text-[12px] text-muted">
                    {step.fileName}
                  </p>
                )}
              </div>

              <button
                type="button"
                aria-label="Qadamni o'chirish"
                onClick={() => remove(step.id)}
                className="mt-6 shrink-0 cursor-pointer text-muted transition hover:text-danger"
              >
                <Trash2 className="size-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      <button
        type="button"
        onClick={add}
        className="mt-3 inline-flex cursor-pointer items-center gap-1.5 rounded-field border border-line px-3 py-1.5 text-[13px] text-body transition hover:bg-line-soft"
      >
        <Plus className="size-4" />
        Qadam qo‘shish
      </button>
    </section>
  );
}