import { useFilePreview } from "@/hooks/useFilePreview";
import { api, getErrorMessage } from "@/lib/api";
import { FileAudio, Image as ImageIcon, Trash2, Upload } from "lucide-react";
import { useRef, useState } from "react";
import { useNotify } from "@/hooks/useNotify";
import { formatBytes } from "@/utils/formatters";

interface FileCardProps {
  title: string;
  /** Rasm yoki audio */
  kind: "image" | "audio";
  /** Mavjud fayl (tahrirlash holati) */
  value?: string | null;
  onChange: (url: string | null) => void;
  /** Yuklashdan keyin saqlanadigan maydon nomi */
  fieldName?: string;
  maxSizeMb?: number;
  caption?: string;
}

export default function FileCard({
  title,
  kind,
  value,
  onChange,
  fieldName = "file",
  maxSizeMb = kind === "image" ? 5 : 20,
  caption,
}: FileCardProps) {
  const notify = useNotify();
  const inputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);

  const preview = useFilePreview({
    maxSizeMb,
    acceptTypes: kind === "image" ? ["image/*"] : ["audio/*"],
  });

  const current = preview.file?.url ?? value ?? null;
  const isAudio = kind === "audio";

  const handleUpload = async () => {
    if (!preview.file) return;
    setIsUploading(true);
    try {
      const response = await api.upload<{ url?: string } | string>(
        "/media",
        preview.file.file,
        fieldName,
      );
      const url =
        typeof response === "string"
          ? response
          : (response?.url ?? preview.file.url);

      onChange(url);
      notify.success("Fayl yuklandi");
      preview.reset();
    } catch (err) {
      notify.error(getErrorMessage(err));
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <section className="panel p-5">
      <h3 className="text-[14px] font-semibold text-ink">{title}</h3>

      <input
        ref={inputRef}
        type="file"
        accept={isAudio ? "audio/*" : "image/*"}
        className="hidden"
        onChange={(e) => preview.accept(e.target.files?.[0] ?? null)}
      />

      {/* Tanlangan (saqlanmagan) fayl */}
      {preview.file && !isUploading && (
        <div className="mt-4 rounded-field border border-brand-line bg-brand-soft/40 p-3">
          <p className="truncate text-[13px] font-medium text-ink">
            {preview.file.name}
          </p>
          <p className="text-[12px] text-muted">
            {formatBytes(preview.file.size)}
          </p>
          <div className="mt-2.5 flex gap-2">
            <button
              type="button"
              onClick={() => void handleUpload()}
              className="cursor-pointer rounded-field bg-brand px-3 py-1.5 text-[12px] font-medium text-white transition hover:bg-brand-hover"
            >
              Yuklash
            </button>
            <button
              type="button"
              onClick={preview.reset}
              className="cursor-pointer rounded-field border border-line bg-panel px-3 py-1.5 text-[12px] text-body transition hover:bg-line-soft"
            >
              Bekor qilish
            </button>
          </div>
        </div>
      )}

      {/* Mavjud fayl */}
      {current && !preview.file && (
        <div className="mt-4">
          {isAudio ? (
            <div className="flex items-center gap-3 rounded-field border border-line bg-line-soft/50 p-3">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-ok-soft text-ok">
                <FileAudio className="size-4" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[13px] font-medium text-ink">
                  Audio fayl
                </p>
                <audio
                  src={current}
                  controls
                  className="mt-1 h-8 w-full"
                  preload="none"
                />
              </div>
              <button
                type="button"
                aria-label="O'chirish"
                onClick={() => onChange(null)}
                className="cursor-pointer text-muted transition hover:text-danger"
              >
                <Trash2 className="size-4" />
              </button>
            </div>
          ) : (
            <figure>
              <img
                src={current}
                alt={caption ?? title}
                className="h-40 w-full rounded-field border border-line object-cover"
              />
              <figcaption className="mt-2 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="truncate text-[12px] text-body">
                    {caption ?? "Asosiy rasm"}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onChange(null)}
                  aria-label="Rasmni o'chirish"
                  className="cursor-pointer text-muted transition hover:text-danger"
                >
                  <Trash2 className="size-4" />
                </button>
              </figcaption>
            </figure>
          )}
        </div>
      )}

      <button
        type="button"
        disabled={isUploading}
        onClick={() => inputRef.current?.click()}
        className="mt-4 flex w-full cursor-pointer flex-col items-center gap-1 rounded-field border border-dashed border-line py-4 text-body transition hover:border-brand hover:bg-line-soft disabled:opacity-60"
      >
        <span className="flex items-center gap-1.5 text-[13px]">
          {isAudio ? (
            <FileAudio className="size-4 text-brand" />
          ) : (
            <ImageIcon className="size-4 text-brand" />
          )}
          {isAudio ? "Audio fayl yuklash" : "Rasmni almashtirish"}
          <Upload className="size-3.5 text-faint" />
        </span>
        <span className="text-[12px] text-faint">
          {isAudio ? `MP3 · ${maxSizeMb} MB gacha` : "JPG, PNG · 5 MB gacha"}
        </span>
      </button>

      {isUploading && (
        <p className="mt-2 text-[12px] text-muted">Yuklanmoqda…</p>
      )}
      {preview.error && (
        <p className="mt-2 text-[12px] text-danger">{preview.error}</p>
      )}
    </section>
  );
}