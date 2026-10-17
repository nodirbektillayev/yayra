import { TextInput } from "@/components/form/Controls";
import Field from "@/components/form/Field";
import { endpoints } from "@/config/endpoints";
import { useNotify } from "@/hooks/useNotify";
import { api, getErrorMessage } from "@/lib/api";
import { Modal } from "antd";
import { useState } from "react";
import type { Author } from "@/types/api";

export interface AuthorDraft {
  id?: number;
  firstName: string;
  middleName: string;
  lastName: string;
}

interface AuthorModalProps {
  open: boolean;
  draft: AuthorDraft | null;
  onClose: () => void;
  onSaved: () => void;
}

export default function AuthorModal({
  open,
  draft,
  onClose,
  onSaved,
}: AuthorModalProps) {
  const notify = useNotify();
  const [form, setForm] = useState<AuthorDraft>({
    firstName: "",
    middleName: "",
    lastName: "",
  });
  const [isSaving, setIsSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const key = draft ? String(draft.id) : "new";
  const [loadedKey, setLoadedKey] = useState<string | null>(null);
  if (open && loadedKey !== key) {
    setLoadedKey(key);
    setForm({
      firstName: draft?.firstName ?? "",
      middleName: draft?.middleName ?? "",
      lastName: draft?.lastName ?? "",
    });
    setErrors({});
  }

  const close = () => {
    setLoadedKey(null);
    onClose();
  };

  const patch = <K extends keyof AuthorDraft>(k: K, v: AuthorDraft[K]) =>
    setForm((prev) => ({ ...prev, [k]: v }));

  const save = async () => {
    const next: Record<string, string> = {};
    if (!form.firstName.trim()) next.firstName = "Ismni kiriting";
    if (!form.lastName.trim()) next.lastName = "Familiyani kiriting";
    setErrors(next);
    if (Object.keys(next).length) return;

    const payload = {
      firstName: form.firstName.trim(),
      middleName: form.middleName.trim() || null,
      lastName: form.lastName.trim(),
    };

    setIsSaving(true);
    try {
      if (draft?.id) {
        await api.put<Author>(endpoints.authors.update(draft.id), payload);
        notify.success("O‘zgarishlar saqlandi");
      } else {
        await api.post<Author>(endpoints.authors.create, payload);
        notify.success("Muallif qo‘shildi");
      }
      onSaved();
      close();
    } catch (err) {
      notify.error(getErrorMessage(err));
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Modal
      open={open}
      onCancel={close}
      onOk={() => void save()}
      okText={draft?.id ? "Saqlash" : "Qo‘shish"}
      cancelText="Bekor qilish"
      confirmLoading={isSaving}
      title={draft?.id ? "Muallifni tahrirlash" : "Yangi muallif"}
      centered
      destroyOnHidden
    >
      <div className="grid grid-cols-2 gap-3 pt-4">
        <Field label="Ism" required error={errors.firstName}>
          <TextInput
            value={form.firstName}
            invalid={Boolean(errors.firstName)}
            placeholder="Malika"
            onChange={(e) => patch("firstName", e.target.value)}
          />
        </Field>

        <Field label="Familiya" required error={errors.lastName}>
          <TextInput
            value={form.lastName}
            invalid={Boolean(errors.lastName)}
            placeholder="Tursunova"
            onChange={(e) => patch("lastName", e.target.value)}
          />
        </Field>

        <Field
          label="Sharif"
          className="col-span-2"
          hint="Ixtiyoriy: o‘rta ism (masalan Rustamovna)"
        >
          <TextInput
            value={form.middleName}
            placeholder="Rustamovna"
            onChange={(e) => patch("middleName", e.target.value)}
          />
        </Field>
      </div>
    </Modal>
  );
}
