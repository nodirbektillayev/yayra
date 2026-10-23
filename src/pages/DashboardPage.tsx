import StateMessage from "@/components/ui/StateMessage";
import StatusTag from "@/components/ui/StatusTag";
import Thumb from "@/components/ui/Thumb";
import { endpoints } from "@/config/endpoints";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { useApi } from "@/hooks/useApi";
import {
  BookOpen,
  CalendarCheck,
  Layers,
  Shapes,
  UsersRound,
  type LucideIcon,
} from "lucide-react";
import { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import type { Activity, Category, Story, User } from "@/types/api";
import { formatDate, formatLongDate } from "@/utils/formatters";
import {
  dedupeById,
  toActivityRow,
  toStoryRow,
  type ActivityRow,
  type StoryRow,
} from "@/utils/presenters";

interface StatCard {
  label: string;
  value: string;
  hint: string;
  icon: LucideIcon;
  tile: string;
  iconColor: string;
}

const DashboardPage = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  const stories = useApi<Story[]>(endpoints.stories.list);
  const activities = useApi<Activity[]>(endpoints.activities.list);
  const categories = useApi<Category[]>(endpoints.categories.list);
  const users = useApi<User[]>(endpoints.users.list);

  const isLoading =
    stories.isLoading ||
    activities.isLoading ||
    categories.isLoading ||
    users.isLoading;
  const error =
    stories.error ?? activities.error ?? categories.error ?? users.error;

  const refetchAll = () => {
    void stories.refetch();
    void activities.refetch();
    void categories.refetch();
    void users.refetch();
  };

  const activityRows = useMemo(
    () => dedupeById((activities.data ?? []).map(toActivityRow)),
    [activities.data],
  );
  const storyRows = useMemo(
    () => dedupeById((stories.data ?? []).map(toStoryRow)),
    [stories.data],
  );
  const categoryCount = new Set((categories.data ?? []).map((c) => c.id)).size;

  const cards: StatCard[] = [
    {
      label: "Jami activities",
      value: String(activityRows.length),
      hint: `${activityRows.filter((a) => a.status === "PUBLISHED").length} ta chop etilgan`,
      icon: Shapes,
      tile: "bg-tile-blue",
      iconColor: "text-brand",
    },
    {
      label: "Jami hikoyalar",
      value: String(storyRows.length),
      hint: `${storyRows.filter((s) => s.raw.liked).length} ta yoqilgan`,
      icon: BookOpen,
      tile: "bg-tile-green",
      iconColor: "text-ok",
    },
    {
      label: "Foydalanuvchilar",
      value: String((users.data ?? []).length),
      hint: "Ro‘yxatdan o‘tgan foydalanuvchilar",
      icon: UsersRound,
      tile: "bg-tile-red",
      iconColor: "text-danger",
    },
    {
      label: "Kategoryalar",
      value: String(categoryCount),
      hint: "Faol guruh va skill",
      icon: Layers,
      tile: "bg-tile-amber",
      iconColor: "text-warn",
    },
  ];

  const recent = [...storyRows, ...activityRows]
    .sort((a, b) => b.id - a.id)
    .slice(0, 6);

  const firstName = user?.firstName ?? user?.name?.split(" ")[0] ?? "";

  return (
    <div>
      {/* Sarlavha */}
      <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-[24px] leading-tight font-semibold text-ink">
            Xayri kun, {firstName}!
          </h1>
          <p className="mt-1 text-[13px] text-muted">
            Bugungi ishlarim bir joyda kuzatilg.
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 text-[13px] text-muted">
          <CalendarCheck className="size-4" />
          {formatLongDate(new Date())}
        </span>
      </div>

      {/* Statistika */}
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map(({ label, value, hint, icon: Icon, tile, iconColor }) => (
          <div key={label} className="panel p-4">
            <div className="flex items-start justify-between gap-2">
              <span className="text-[13px] text-muted">{label}</span>
              <span
                className={`flex size-8 shrink-0 items-center justify-center rounded-lg ${tile} ${iconColor}`}
              >
                <Icon className="size-4" />
              </span>
            </div>
            <p className="mt-3 text-[28px] leading-none font-semibold text-ink">
              {value}
            </p>
            <p className="mt-2 truncate text-[12px] text-muted">{hint}</p>
          </div>
        ))}
      </div>

      {/* So'nggi qo'shilganlar */}
      <div>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-[16px] font-semibold text-ink">
            So‘nggi qo‘shilgan
          </h2>
          <button
            type="button"
            onClick={() => navigate("/dashboard/activities")}
            className="cursor-pointer text-[12px] text-muted transition hover:text-brand"
          >
            Eng yangi 6 ta material
          </button>
        </div>

        <StateMessage
          isLoading={isLoading}
          error={error}
          onRetry={refetchAll}
          isEmpty={recent.length === 0}
          emptyText="Hali material qo‘shilmagan"
        >
          <div className="panel overflow-hidden">
            <table className="w-full">
              <thead>
                <tr className="border-b border-line-soft text-left">
                  <Th className="w-14">Rasm</Th>
                  <Th>Nomi</Th>
                  <Th className="hidden md:table-cell">Turi</Th>
                  <Th>Yosh</Th>
                  <Th className="hidden lg:table-cell">Holati</Th>
                  <Th className="w-32 text-right">Qo‘shilgan sana</Th>
                </tr>
              </thead>
              <tbody>
                {recent.map((row) => (
                  <RecentRow
                    key={`${row.type}-${row.id}`}
                    row={row}
                    onOpen={() =>
                      navigate(
                        row.type === "activity"
                          ? "/dashboard/activities"
                          : "/dashboard/stories",
                      )
                    }
                  />
                ))}
              </tbody>
            </table>
          </div>
        </StateMessage>
      </div>
    </div>
  );
}

function Th({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <th
      className={`px-5 py-3 text-[12px] font-medium text-muted ${className}`}
    >
      {children}
    </th>
  );
}

function RecentRow({
  row,
  onOpen,
}: {
  row: StoryRow | ActivityRow;
  onOpen: () => void;
}) {
  return (
    <tr
      onClick={onOpen}
      className="cursor-pointer border-b border-line-soft transition last:border-0 hover:bg-canvas"
    >
      <td className="px-5 py-2.5">
        <Thumb src={row.image} alt={row.title} size="md" />
      </td>
      <td className="px-5 py-2.5">
        <p className="truncate text-[13px] font-medium text-ink">
          {row.title}
        </p>
      </td>
      <td className="hidden px-5 py-2.5 text-[13px] text-body capitalize md:table-cell">
        {row.type}
      </td>
      <td className="px-5 py-2.5 text-[13px] text-body">{row.ageRange}</td>
      <td className="hidden px-5 py-2.5 text-[13px] text-body lg:table-cell">
        <StatusTag status={row.status} />
      </td>
      <td className="px-5 py-2.5 text-right text-[12px] text-muted">
        {row.date ? formatDate(row.date) : "—"}
      </td>
    </tr>
  );
}

export default DashboardPage;