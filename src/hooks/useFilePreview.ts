import { useCallback, useEffect, useRef, useState } from "react";

export interface FilePreview {
  file: File;
  url: string;
  name: string;
  size: number;
  type: string;
}

export interface UseFilePreviewResult {
  file: FilePreview | null;
  error: string | null;
  setFile: (file: File | null) => void;
  reset: () => void;
  /** <input type="file"> uchun onChange handleri */
  handleChange: (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => void;
  /** URL.createObjectURL yaratish (drag & drop uchun) */
  accept: (file: File | null | undefined) => void;
}

const MAX_SIZE_MB = 10;

/**
 * Tanlangan faylning ko'rish URL'i va validatsiyasi.
 * Media kutubxona (rasm/video yuklash) uchun.
 */
export function useFilePreview({
  maxSizeMb = MAX_SIZE_MB,
  acceptTypes,
}: {
  maxSizeMb?: number;
  acceptTypes?: string[];
} = {}): UseFilePreviewResult {
  const [file, setFile] = useState<FilePreview | null>(null);
  const [error, setError] = useState<string | null>(null);
  const urlRef = useRef<string | null>(null);

  const revoke = useCallback(() => {
    if (urlRef.current) {
      URL.revokeObjectURL(urlRef.current);
      urlRef.current = null;
    }
  }, []);

  const reset = useCallback(() => {
    revoke();
    setFile(null);
    setError(null);
  }, [revoke]);

  useEffect(() => revoke, [revoke]);

  const accept = useCallback(
    (incoming: File | null | undefined) => {
      if (!incoming) {
        reset();
        return;
      }

      if (incoming.size > maxSizeMb * 1024 * 1024) {
        setError(`Fayl hajmi ${maxSizeMb} MB dan oshmasligi kerak`);
        reset();
        return;
      }

      if (acceptTypes?.length) {
        const ok = acceptTypes.some((type) =>
          type.endsWith("/*") ? incoming.type.startsWith(type.slice(0, -1)) : incoming.type === type,
        );
        if (!ok) {
          setError("Bu fayl turi qabul qilinmaydi");
          reset();
          return;
        }
      }

      revoke();
      const url = URL.createObjectURL(incoming);
      urlRef.current = url;
      setError(null);
      setFile({
        file: incoming,
        url,
        name: incoming.name,
        size: incoming.size,
        type: incoming.type,
      });
    },
    [acceptTypes, maxSizeMb, reset, revoke],
  );

  return {
    file,
    error,
    setFile: accept,
    reset,
    handleChange: (event) => accept(event.target.files?.[0] ?? null),
    accept,
  };
}

export default useFilePreview;