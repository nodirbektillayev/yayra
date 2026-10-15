import PageHeader from "@/components/ui/PageHeader";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { useNotify } from "@/hooks/useNotify";
import { RefreshCw } from "lucide-react";
import { useState } from "react";
import StatusTag from "@/components/ui/StatusTag";
import { formatLongDate, getInitials } from "@/utils/formatters";

const ProfilePage = () => {
  const { user, refreshUser } = useAuth();
  const notify = useNotify();
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      await refreshUser();
      notify.success("Maʼlumot yangilandi");
    } catch {
      notify.error("Yangilab boʻlmadi");
    } finally {
      setIsRefreshing(false);
    }
  };

  if (!user) {
    return (
      <div className="panel px-6 py-16 text-center text-[13px] text-muted">
        Profil maʼlumoti yuklanmadi
      </div>
    );
  }

  const rows: [string, React.ReactNode][] = [
    ["Ism", user.firstName ?? "—"],
    ["Familiya", user.lastName ?? "—"],
    ["Email", user.email ?? "—"],
    ["Telefon", user.phone ?? "—"],
    ["Rol", <StatusTag key="role" status="published" />],
    [
      "Kirish huquqi",
      user.permissions?.length ? (
        <div className="flex flex-wrap gap-1.5">
          {user.permissions.map((permission) => (
            <span
              key={permission}
              className="rounded-md bg-neutral-soft px-2 py-0.5 text-[12px] text-neutral"
            >
              {permission}
            </span>
          ))}
        </div>
      ) : (
        "—"
      ),
    ],
  ];

  return (
    <div>
      <PageHeader
        title="Profile"
        subtitle="Hisobingiz va ruxsatlaringiz."
        actions={
          <button
            type="button"
            onClick={() => void handleRefresh()}
            disabled={isRefreshing}
            className="flex cursor-pointer items-center gap-1.5 rounded-field border border-line bg-panel px-3.5 py-2 text-[13px] text-body transition hover:bg-line-soft disabled:opacity-60"
          >
            <RefreshCw className={`size-4 ${isRefreshing ? "animate-spin" : ""}`} />
            Yangilash
          </button>
        }
      />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[320px_1fr]">
        {/* Vizitka */}
        <section className="panel flex flex-col items-center p-6 text-center">
          <span className="flex size-16 items-center justify-center rounded-full bg-danger-soft text-[18px] font-semibold text-danger">
            {getInitials(user.name)}
          </span>
          <p className="mt-3 text-[16px] font-semibold text-ink">{user.name}</p>
          <p className="text-[13px] text-muted">{user.email}</p>

          <div className="mt-4 w-full border-t border-line-soft pt-4 text-left">
            <p className="text-[12px] text-muted">Rol</p>
            <p className="mt-0.5 text-[13px] font-medium text-ink">
              {user.role ?? "—"}
            </p>

            <p className="mt-3 text-[12px] text-muted">Oxirgi kirish</p>
            <p className="mt-0.5 text-[13px] font-medium text-ink">
              {formatLongDate(new Date())}
            </p>
          </div>
        </section>

        {/* Maʼlumotlar */}
        <section className="panel p-5">
          <h2 className="mb-4 text-[14px] font-semibold text-ink">
            Hisob maʼlumotlari
          </h2>

          <dl className="divide-y divide-line-soft">
            {rows.map(([label, value]) => (
              <div
                key={label}
                className="flex flex-wrap items-center justify-between gap-2 py-3"
              >
                <dt className="text-[13px] text-muted">{label}</dt>
                <dd className="text-[13px] font-medium text-ink">{value}</dd>
              </div>
            ))}
          </dl>
        </section>
      </div>
    </div>
  );
};

export default ProfilePage;