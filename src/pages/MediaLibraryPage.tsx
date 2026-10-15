import EmptyState from "@/components/ui/EmptyState";
import PageHeader from "@/components/ui/PageHeader";
import TabsFilter, { type FilterTab } from "@/components/ui/TabsFilter";
import { endpoints } from "@/config/endpoints";
import { useFilePreview } from "@/hooks/useFilePreview";
import { useNotify } from "@/hooks/useNotify";
import { api, getErrorMessage } from "@/lib/api";
import {
  FileAudio,
  Image as ImageIcon,
  MoreHorizontal,
  Play,
  Search,
  Upload,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Alert, Progress } from "antd";
import type { MediaItem } from "@/types/api";
import { formatBytes, formatDate } from "@/utils/formatters";

type MediaTab = "all" | "image" | "video" | "audio";

const TABS: FilterTab[] = [
  { key: "all", label: "Hammasi" },
  { key: "image", label: "Rasmlar" },
  { key: "video", label: "Video" },
  { key: "audio", label: "Audio" },
];

const MAX_SIZE_MB = 20;

function kindOf(item: MediaItem): "image" | "video" | "audio" {
  const type = item.mimeType ?? "";
  if (type.startsWith("audio")) return "audio";
  if (type.startsWith("video")) return "video";
  if (type.startsWith("image")) return "image";

  const url = item.url.toLowerCase();
  if (/\.(mp3|wav|ogg|m4a|aac)$/.test(url)) return "audio";
  if (/\.(mp4|webm|mov)$/.test(url)) return "video";
  return "image";
}

const MediaLibraryPage = () => {
  const notify = useNotify();
  const inputRef = useRef<HTMLInputElement>(null);

  const [items, setItems] = useState<MediaItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [search, setSearch] = useState("");
  const [tab, setTab] = useState<MediaTab>("all");

  const preview = useFilePreview({
    maxSizeMb: MAX_SIZE_MB,
    acceptTypes: ["image/*", "video/*", "audio/*"],
  });

  const load = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await api.get<MediaItem[] | { data?: MediaItem[] }>(
        endpoints.media.list,
      );
      setItems(Array.isArray(response) ? response : (response?.data ?? []));
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => void load());
    return () => window.clearTimeout(timer);
  }, [load]);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return items.filter((item) => {
      if (tab !== "all" && kindOf(item) !== tab) return false;
      if (!query) return true;
      return item.name.toLowerCase().includes(query);
    });
  }, [items, search, tab]);

  const upload = async () => {
    if (!preview.file) return;
    setIsUploading(true);
    setProgress(0);
    try {
      await api.upload<MediaItem | MediaItem[]>(
        endpoints.media.upload,
        preview.file.file,
        "file",
        {
          onUploadProgress: (event) => {
            if (event.total) {
              setProgress(Math.round((event.loaded / event.total) * 100));
            }
          },
        },
      );
      notify.success("Fayl yuklandi");
      preview.reset();
      await load();
    } catch (err) {
      notify.error(getErrorMessage(err));
    } finally {
      setIsUploading(false);
    }
  };

  const openPicker = () => inputRef.current?.click();

  return (
    <div>
      <PageHeader
        title="Media kutubxona"
        subtitle="Activities va hikoyalar uchun rasmlar, videolar va audio fayllar."
        meta={`${items.length} ta fayl`}
        actions={
          <button
            type="button"
            onClick={openPicker}
            className="flex cursor-pointer items-center gap-1.5 rounded-field bg-brand px-3.5 py-2 text-[13px] font-medium text-white transition hover:bg-brand-hover"
          >
            <Upload className="size-4" />
            Fayl yuklash
          </button>
        }
      />

      <input
        ref={inputRef}
        type="file"
        accept="image/*,video/*,audio/*"
        className="hidden"
        onChange={(e) => preview.accept(e.target.files?.[0] ?? null)}
      />

      {/* Tanlangan fayl */}
      {(preview.file || isUploading || preview.error) && (
        <div className="panel mb-4 p-4">
          {preview.file && (
            <div className="flex items-center gap-3">
              <img
                src={preview.file.url}
                alt=""
                className="size-12 rounded-lg border border-line object-cover"
              />
              <div className="min-w-0 flex-1">
                <p className="truncate text-[13px] font-medium text-ink">
                  {preview.file.name}
                </p>
                <p className="text-[12px] text-muted">
                  {formatBytes(preview.file.size)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => void upload()}
                disabled={isUploading}
                className="cursor-pointer rounded-field bg-brand px-3.5 py-2 text-[13px] font-medium text-white transition hover:bg-brand-hover disabled:opacity-60"
              >
                {isUploading ? "Yuklanmoqda…" : "Yuborish"}
              </button>
            </div>
          )}

          {isUploading && (
            <Progress percent={progress} size="small" className="mt-3" />
          )}
          {preview.error && (
            <Alert type="error" showIcon title={preview.error} className="mt-3" />
          )}
        </div>
      )}

      {/* Qidirish + tablar */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <label className="relative block w-full max-w-64">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-faint" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Qidirish"
            className="w-full rounded-field border border-line bg-panel py-2 pr-3 pl-9 text-[13px] text-body outline-none transition placeholder:text-faint focus:border-brand focus:ring-2 focus:ring-brand-soft"
          />
        </label>
        <TabsFilter
          tabs={TABS}
          active={tab}
          onChange={(key) => setTab(key as MediaTab)}
        />
      </div>

      {isLoading ? (
        <div className="panel py-16 text-center text-[13px] text-muted">
          Yuklanmoqda…
        </div>
      ) : error ? (
        <div className="panel p-5">
          <p className="text-[13px] text-muted">{error}</p>
          <button
            type="button"
            onClick={() => void load()}
            className="mt-3 cursor-pointer rounded-field border border-line px-3 py-1.5 text-[13px] text-body transition hover:bg-line-soft"
          >
            Qayta urinish
          </button>
        </div>
      ) : filtered.length === 0 ? (
        <div className="panel">
          <EmptyState
            icon={ImageIcon}
            title="Hali fayl yuklanmagan"
            description="Rasm, video yoki audio fayl yuklang. Ularni ma’lumotlar va materiallarga bog‘lash uchun ishlatishingiz mumkin."
            action={{
              label: "Fayl yuklash",
              icon: <Upload className="size-4" />,
              onClick: openPicker,
            }}
          />
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {filtered.map((item) => (
            <MediaCard key={item.id} item={item} />
          ))}
        </div>
      )}
    </div>
  );
}

function MediaCard({ item }: { item: MediaItem }) {
  const kind = kindOf(item);

  return (
    <figure className="panel group relative overflow-hidden">
      <div className="relative h-32 bg-line-soft">
        {kind === "audio" ? (
          <div className="flex h-full flex-col items-center justify-center gap-2 text-ok">
            <FileAudio className="size-6" />
            <Waveform />
          </div>
        ) : (
          <>
            <img
              src={item.url}
              alt={item.name}
              loading="lazy"
              className="size-full object-cover"
            />
            {kind === "video" && (
              <span className="absolute inset-0 flex items-center justify-center">
                <span className="flex size-9 items-center justify-center rounded-full bg-white/85 text-brand">
                  <Play className="size-4 fill-current" />
                </span>
              </span>
            )}
          </>
        )}
      </div>

      <button
        type="button"
        aria-label="Boshqa amallar"
        className="absolute top-2 right-2 flex size-6 cursor-pointer items-center justify-center rounded-md bg-white/85 text-body opacity-0 transition group-hover:opacity-100"
      >
        <MoreHorizontal className="size-4" />
      </button>

      <figcaption className="p-3">
        <p className="truncate text-[13px] font-medium text-ink">{item.name}</p>
        <p className="mt-0.5 truncate text-[11px] text-muted">
          {item.size ? `${formatBytes(item.size)} · ` : ""}
          {formatDate(item.createdAt)}
        </p>
      </figcaption>
    </figure>
  );
}

function Waveform() {
  const bars = [6, 12, 8, 16, 10, 14, 7, 12, 5, 10];
  return (
    <div className="flex h-8 items-center gap-0.5" aria-hidden="true">
      {bars.map((height, index) => (
        <span
          key={index}
          className="w-0.5 rounded-full bg-current opacity-70"
          style={{ height }}
        />
      ))}
    </div>
  );
}

export default MediaLibraryPage;