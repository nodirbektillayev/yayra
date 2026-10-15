import { SelectInput, TextInput } from "@/components/form/Controls";
import Field from "@/components/form/Field";
import { endpoints } from "@/config/endpoints";
import { useNotify } from "@/hooks/useNotify";
import { api, getErrorMessage } from "@/lib/api";
import { Modal } from "antd";
import { useState } from "react";

interface AdminModalProps {
  open: boolean;
  onClose: () => void;
  onSaved: () => void;
}

const ROLES = ["Asoschi", "Kontent muharriri"];

/** Admin qo'shish modali. */
export default function AdminModal({
  open,
  onClose,
  onSaved,
}: AdminModalProps) {
  const notify = useNotify();
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("Asoschi");
  const [isSaving, setIsSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const reset = () => {
    setFirstName("");
    setLastName("");
    setEmail("");
    setPassword("");
    setRole("Asoschi");
    setErrors({});
  };

  const close = () => {
    reset();
    onClose();
  };

  const save = async () => {
    const next: Record<string, string> = {};
    if (!firstName.trim()) next.firstName = "Ismni kiriting";
    if (!lastName.trim()) next.lastName = "Familiyani kiriting";
    if (!/^\S+@\S+\.\S+$/.test(email)) next.email = "Email to‘g‘ri emas";
    if (password.length < 6) next.password = "Kamida 6 ta belgi";
    setErrors(next);
    if (Object.keys(next).length) return;

    setIsSaving(true);
    try {
      await api.post(endpoints.admins.create, {
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        email: email.trim(),
        password,
        role,
      });
      notify.success("Admin qo‘shildi");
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
      okText="Qo‘shish"
      cancelText="Bekor qilish"
      confirmLoading={isSaving}
      title="Admin qo‘shish"
      centered
      destroyOnHidden
    >
      <div className="grid grid-cols-2 gap-3 pt-4">
        <Field label="Ism" required error={errors.firstName}>
          <TextInput
            value={firstName}
            invalid={Boolean(errors.firstName)}
            onChange={(e) => setFirstName(e.target.value)}
          />
        </Field>

        <Field label="Familiya" required error={errors.lastName}>
          <TextInput
            value={lastName}
            invalid={Boolean(errors.lastName)}
            onChange={(e) => setLastName(e.target.value)}
          />
        </Field>

        <Field label="Email" required error={errors.email} className="col-span-2">
          <TextInput
            type="email"
            value={email}
            invalid={Boolean(errors.email)}
            placeholder="admin@yayra.uz"
            onChange={(e) => setEmail(e.target.value)}
          />
        </Field>

        <Field
          label="Parol"
          required
          error={errors.password}
          hint="Kamida 6 ta belgi"
          className="col-span-2"
        >
          <TextInput
            type="password"
            value={password}
            invalid={Boolean(errors.password)}
            onChange={(e) => setPassword(e.target.value)}
          />
        </Field>

        <Field label="Rol" className="col-span-2">
          <SelectInput value={role} onChange={(e) => setRole(e.target.value)}>
            {ROLES.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </SelectInput>
        </Field>
      </div>
    </Modal>
  );
}