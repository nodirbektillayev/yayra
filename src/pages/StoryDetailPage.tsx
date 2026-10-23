import PageHeader from "@/components/ui/PageHeader";
import StateMessage from "@/components/ui/StateMessage";
import { endpoints } from "@/config/endpoints";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { useApi } from "@/hooks/useApi";
import { useNotify } from "@/hooks/useNotify";
import { api } from "@/lib/api";
import { Clock, Heart, Languages } from "lucide-react";
import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import type { Lang, Story } from "@/types/api";
import {
  formatDuration,
  formatFullName,
  getTranslation,
  localizedName,
} from "@/utils/formatters";

const LANGS: { key: Lang; label: string }[] = [
  { key: "uz", label: "O‘zbekcha" },
  { key: "ru", label: "Русский" },
  { key: "en", label: "English" },
];

const StoryDetailPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const notify = useNotify();
  const { user } = useAuth();

  const [lang, setLang] = useState<Lang>("uz");
  const [isSaving, setIsSaving] = useState(false);

  const {
    data: story,
    isLoading,
    error,
    refetch,
  } = useApi<Story>(id ? endpoints.stories.detail(id) : null);

  const translation = getTranslation(story?.translations, lang);
  const isLiked = story?.liked ?? false;

  const toggleLike = async () => {
    if (!story || isSaving) return;
    setIsSaving(true);
    try {
      await api.post(endpoints.stories.like(story.id));
      await refetch();
      notify.success(isLiked ? "Yoqilganlik olindi" : "Hikoya yoqildi");
    } catch {
      notify.error("Amalni bajarib boʻlmadi");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div>
      <PageHeader
        title={translation?.title ?? story?.title ?? "Hikoya"}
        subtitle={`${formatFullName(story?.author)} · ${story?.readingTime ?? 0} daqiqa o‘qish`}
        back={{
          label: "Hikoyalar joylashuvi",
          onClick: () => navigate("/dashboard/stories"),
        }}
        badge={
          story && (
            <span className="rounded-md bg-neutral-soft px-2 py-0.5 text-[12px] font-medium text-neutral">
              {story.liked ? "Yoqilgan" : "Chop etilgan"}
            </span>
          )
        }
        actions={
          <button
            type="button"
            onClick={() => void toggleLike()}
            disabled={isSaving}
            className="flex cursor-pointer items-center gap-1.5 rounded-field border border-line bg-panel px-3.5 py-2 text-[13px] text-body transition hover:bg-line-soft disabled:opacity-60"
          >
            <Heart
              className={`size-4 ${isLiked ? "fill-brand text-brand" : ""}`}
            />
            {isLiked ? "Yoqilgan" : "Yoqish"}
          </button>
        }
      />

      <StateMessage
        isLoading={isLoading}
        error={error}
        onRetry={() => void refetch()}
        isEmpty={!story}
        emptyText="Hikoya topilmadi"
      >
        {story && (
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1fr_300px]">
            <article className="panel overflow-hidden">
              <img
                src={story.pictureUrl}
                alt={translation?.title ?? story.title}
                className="h-64 w-full object-cover"
              />

              <div className="p-6">
                <h2 className="text-[20px] font-semibold text-ink">
                  {translation?.title ?? story.title}
                </h2>

                <div className="mt-3 flex flex-wrap items-center gap-4 border-b border-line-soft pb-4 text-[13px] text-muted">
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="size-3.5" />
                    {formatDuration(story.readingTime)}
                  </span>
                  <span>
                    {story.minAge}–{story.maxAge} yosh
                  </span>
                  <span className="flex flex-wrap gap-1.5">
                    {story.genres.map((genre) => (
                      <span
                        key={genre.id}
                        className="rounded-md bg-line-soft px-2 py-0.5 text-[12px] text-body"
                      >
                        {localizedName(genre.name, lang)}
                      </span>
                    ))}
                  </span>
                </div>

                <p className="mt-4 text-[15px] leading-relaxed whitespace-pre-line text-body">
                  {translation?.content ?? ""}
                </p>

                {user && (
                  <p className="mt-6 border-t border-line-soft pt-4 text-[12px] text-muted">
                    Ko‘rib chiqayotgan: {user.name}
                  </p>
                )}
              </div>
            </article>

            {/* Yon panel */}
            <aside className="space-y-4">
              <section className="panel p-5">
                <h3 className="text-[14px] font-semibold text-ink">Tarjima</h3>
                <div className="mt-3 flex flex-col gap-1">
                  {LANGS.map(({ key, label }) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setLang(key)}
                      className={`flex cursor-pointer items-center justify-between rounded-md px-3 py-2 text-[13px] transition ${
                        lang === key
                          ? "bg-brand-soft font-medium text-brand"
                          : "text-body hover:bg-line-soft"
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <Languages className="size-3.5" />
                        {label}
                      </span>
                      {lang === key && <span aria-hidden="true">✓</span>}
                    </button>
                  ))}
                </div>
              </section>

              <section className="panel p-5">
                <h3 className="text-[14px] font-semibold text-ink">Muallif</h3>
                <p className="mt-2 text-[13px] text-body">
                  {formatFullName(story.author)}
                </p>
              </section>
            </aside>
          </div>
        )}
      </StateMessage>
    </div>
  );
};

export default StoryDetailPage;
