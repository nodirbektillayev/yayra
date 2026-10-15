import { App } from "antd";
import { useMemo } from "react";

export type NotifyVariant = "success" | "error" | "warning" | "info";

/**
 * antd <App> ichida ishlaydigan xabar yuborish (toast).
 *   const notify = useNotify();
 *   notify.success("Saqlandi");
 *   await notify.confirm({ ... })
 */
export function useNotify() {
  const { message, notification, modal } = App.useApp();

  return useMemo(
    () => ({
      message,
      notification,
      modal,

      success: (content: string) => message.success(content),
      error: (content: string) => message.error(content),
      warning: (content: string) => message.warning(content),
      info: (content: string) => message.info(content),

      /** Xatolik uchun qisqa toast */
      fromError: (error: unknown, fallback = "Xatolik yuz berdi") => {
        const text =
          error instanceof Error && error.message ? error.message : fallback;
        message.error(text);
        return text;
      },

      /** Aniq ogohlantirish (notification) — uzoq turadi, o'ng yuqorida */
      alert: (
        variant: NotifyVariant,
        title: string,
        description?: string,
      ) => {
        notification[variant]({
          message: title,
          description,
          placement: "topRight",
          duration: 4,
        });
      },

      /** "Ha, o'chirish" uslubidagi tasdiqlash */
      confirm: (options: {
        title: string;
        content?: string;
        okText?: string;
        cancelText?: string;
        danger?: boolean;
        onOk: () => void | Promise<unknown>;
      }) =>
        modal.confirm({
          ...options,
          centered: true,
          okButtonProps: options.danger
            ? { danger: true, style: { background: "#d1563f" } }
            : undefined,
        }),
    }),
    [message, notification, modal],
  );
}

export type Notify = ReturnType<typeof useNotify>;

export default useNotify;