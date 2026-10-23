// import { SelectInput, TextInput } from "@/components/form/Controls";
// import Field from "@/components/form/Field";
// import { useNotify } from "@/hooks/useNotify";
// import { api, getErrorMessage } from "@/lib/api";
// import { Modal } from "antd";
// import { useState } from "react";
// import type { Lang } from "@/types/api";

// export interface NameLangDraft {
//   id?: number;
//   name: string;
//   lang: Lang;
// }

// interface NameLangModalProps {
//   open: boolean;
//   draft: NameLangDraft | null;
//   onClose: () => void;
//   onSaved: () => void;
//   endpoints: { create: string; update: (id: number) => string };

//   noun?: { singular: string; genitive: string };
// }

// export default function NameLangModal({
//   open,
//   draft,
//   onClose,
//   onSaved,
//   endpoints: ep,
//   noun = { singular: "kategoriya", genitive: "Kategoriyani" },
// }: NameLangModalProps) {
//   const notify = useNotify();
//   const [name, setName] = useState("");
//   const [lang, setLang] = useState<Lang>("uz");
//   const [isSaving, setIsSaving] = useState(false);
//   const [error, setError] = useState<string | null>(null);

//   // Modal ochilganda maydonlarni joriy draft bilan to'ldirish
//   // (React "render paytida holatni moslashtirish" namunasi)
//   const key = draft ? String(draft.id) : "new";
//   const [loadedKey, setLoadedKey] = useState<string | null>(null);
//   if (open && loadedKey !== key) {
//     setLoadedKey(key);
//     setName(draft?.name ?? "");
//     setLang(draft?.lang ?? "uz");
//     setError(null);
//   }

//   const close = () => {
//     setLoadedKey(null);
//     onClose();
//   };

//   const save = async () => {
//     if (!name.trim()) {
//       setError("Nomini kiriting");
//       return;
//     }

//     setIsSaving(true);
//     setError(null);
//     try {
//       if (draft?.id) {
//         await api.put(ep.update(draft.id), { name: name.trim(), lang });
//         notify.success("O‘zgarishlar saqlandi");
//       } else {
//         await api.post(ep.create, { name: name.trim(), lang });
//         notify.success(`${cap(noun.singular)} qo‘shildi`);
//       }
//       onSaved();
//       close();
//     } catch (err) {
//       setError(getErrorMessage(err));
//     } finally {
//       setIsSaving(false);
//     }
//   };

//   return (
//     <Modal
//       open={open}
//       onCancel={close}
//       onOk={() => void save()}
//       okText={draft?.id ? "Saqlash" : "Qo‘shish"}
//       cancelText="Bekor qilish"
//       confirmLoading={isSaving}
//       title={
//         draft?.id ? `${noun.genitive} tahrirlash` : `Yangi ${noun.singular}`
//       }
//       centered
//       destroyOnHidden
//     >
//       <div className="pt-4">
//         <Field label="Nomi" required error={error ?? undefined}>
//           <TextInput
//             value={name}
//             placeholder="Masalan: Sarguzasht"
//             onChange={(e) => {
//               setName(e.target.value);
//               setError(null);
//             }}
//           />
//         </Field>

//         <Field label="Til" className="mt-4">
//           <SelectInput
//             value={lang}
//             onChange={(e) => setLang(e.target.value as Lang)}
//           >
//             <option value="uz">O‘zbekcha</option>
//             <option value="ru">Русский</option>
//             <option value="en">English</option>
//           </SelectInput>
//         </Field>
//       </div>
//     </Modal>
//   );
// }

// function cap(value: string): string {
//   return value.charAt(0).toUpperCase() + value.slice(1);
// }

import { TextInput } from "@/components/form/Controls";
import Field from "@/components/form/Field";
import { useNotify } from "@/hooks/useNotify";
import { api, getErrorMessage } from "@/lib/api";
import type { Lang } from "@/types/api";
import { Modal } from "antd";
import { useState } from "react";

export interface NameLangDraft {
  id?: number;
  name: Partial<Record<Lang, string>>;
}

interface NameLangModalProps {
  open: boolean;
  draft: NameLangDraft | null;
  onClose: () => void;
  onSaved: () => void;
  endpoints: { create: string; update: (id: number) => string };
  noun?: { singular: string; genitive: string };
}

export default function NameLangModal({
  open,
  draft,
  onClose,
  onSaved,
  endpoints: ep,
  noun = { singular: "kategoriya", genitive: "Kategoriyani" },
}: NameLangModalProps) {
  const notify = useNotify();
  const [names, setNames] = useState<Record<Lang, string>>({
    uz: "",
    ru: "",
    en: "",
  });
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Modal ochilganda maydonlarni joriy draft bilan to'ldirish
  const key = draft ? String(draft.id ?? "new") : null;
  const [loadedKey, setLoadedKey] = useState<string | null>(null);
  if (open && loadedKey !== key) {
    setLoadedKey(key);
    setNames({
      uz: draft?.name?.uz ?? "",
      ru: draft?.name?.ru ?? "",
      en: draft?.name?.en ?? "",
    });
    setError(null);
  }

  const close = () => {
    setLoadedKey(null);
    onClose();
  };

  const handleChange = (langKey: Lang, val: string) => {
    setNames((prev) => ({ ...prev, [langKey]: val }));
    setError(null);
  };

  const save = async () => {
    const uz = names.uz.trim();
    const ru = names.ru.trim();
    const en = names.en.trim();

    if (!uz || !ru || !en) {
      setError("Barcha tillarda nomini kiriting");
      return;
    }

    const payload = {
      name: {
        en,
        uz,
        ru,
      },
    };

    setIsSaving(true);
    setError(null);
    try {
      if (draft?.id) {
        await api.put(ep.update(draft.id), payload);
        notify.success("O‘zgarishlar saqlandi");
      } else {
        await api.post(ep.create, payload);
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
        draft?.id ? `${noun.genitive} tahrirlash` : `Yangi ${noun.singular}`
      }
      centered
      destroyOnHidden
    >
      <div className="space-y-4 pt-4">
        <Field label="Nomi (O‘zbekcha)" required>
          <TextInput
            value={names.uz}
            placeholder="Masalan: Sarguzasht"
            onChange={(e) => handleChange("uz", e.target.value)}
          />
        </Field>

        <Field label="Nomi (Русский)" required>
          <TextInput
            value={names.ru}
            placeholder="Например: Приключения"
            onChange={(e) => handleChange("ru", e.target.value)}
          />
        </Field>

        <Field label="Nomi (English)" required error={error ?? undefined}>
          <TextInput
            value={names.en}
            placeholder="For example: Adventure"
            onChange={(e) => handleChange("en", e.target.value)}
          />
        </Field>
      </div>
    </Modal>
  );
}

function cap(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}
