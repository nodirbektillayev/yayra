import { SelectInput, TextInput } from "@/components/form/Controls";
import Field from "@/components/form/Field";
import { useNotify } from "@/hooks/useNotify";
import { api, getErrorMessage } from "@/lib/api";
import { Modal } from "antd";
import { useState } from "react";
import type { Lang } from "@/types/api";

export interface NameLangDraft {
  id?: number;
  name: string;
  lang: Lang;
}

interface NameLangModalProps {
  open: boolean;
  draft: NameLangDraft | null;
  onClose: () => void;
  onSaved: () => void;
  endpoints: { create: string; update: (id: number) => string };
  /** "Kategoriya" / "Janr" — sarlavha va tugmalarda ishlatiladi */
  noun?: { singular: string; genitive: string };
}

/**
 * Nomi + tildan iborat yozuv qo'shish/tahrirlash modali.
 * Kategoriyalar va Genres uchun umumiy.
 */
export default function NameLangModal({
  open,
  draft,
  onClose,
  onSaved,
  endpoints: ep,
  noun = { singular: "kategoriya", genitive: "Kategoriyani" },
}: NameLangModalProps) {
  const notify = useNotify();
  const [name, setName] = useState("");
  const [lang, setLang] = useState<Lang>("uz");
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Modal ochilganda maydonlarni joriy draft bilan to'ldirish
  // (React "render paytida holatni moslashtirish" namunasi)
  const key = draft ? String(draft.id) : "new";
  const [loadedKey, setLoadedKey] = useState<string | null>(null);
  if (open && loadedKey !== key) {
    setLoadedKey(key);
    setName(draft?.name ?? "");
    setLang(draft?.lang ?? "uz");
    setError(null);
  }

  const close = () => {
    setLoadedKey(null);
    onClose();
  };

  const save = async () => {
    if (!name.trim()) {
      setError("Nomini kiriting");
      return;
    }

    setIsSaving(true);
    setError(null);
    try {
      if (draft?.id) {
        await api.put(ep.update(draft.id), { name: name.trim(), lang });
        notify.success("O‘zgarishlar saqlandi");
      } else {
        await api.post(ep.create, { name: name.trim(), lang });
        notify.success(`${cap(noun.singular)} qo‘shildi`);
      }
      onSaved();
      close();
    } catch (err) {
      setError(getErrorMessage(err));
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
      title={
        draft?.id
          ? `${noun.genitive} tahrirlash`
          : `Yangi ${noun.singular}`
      }
      centered
      destroyOnHidden
    >
      <div className="pt-4">
        <Field label="Nomi" required error={error ?? undefined}>
          <TextInput
            value={name}
            placeholder="Masalan: Sarguzasht"
            onChange={(e) => {
              setName(e.target.value);
              setError(null);
            }}
          />
        </Field>

        <Field label="Til" className="mt-4">
          <SelectInput
            value={lang}
            onChange={(e) => setLang(e.target.value as Lang)}
          >
            <option value="uz">O‘zbekcha</option>
            <option value="ru">Русский</option>
            <option value="en">English</option>
          </SelectInput>
        </Field>
      </div>
    </Modal>
  );
}

function cap(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}