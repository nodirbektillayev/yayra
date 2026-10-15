import { LogOut } from "lucide-react";
import { NavLink, useNavigate } from "react-router-dom";

import MainLogo from "@/assets/icons/Logo.png";
import { DASHBOARD_NAV } from "@/config/navigation";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { useNotify } from "@/hooks/useNotify";

function Sidebar() {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const notify = useNotify();

  const handleLogout = async () => {
    try {
      await logout();
      notify.info("Tizimdan chiqdingiz");
      navigate("/login", { replace: true });
    } catch {
      notify.error("Chiqishda xatolik yuz berdi");
    }
  };

  return (
    <aside className="flex w-60 shrink-0 flex-col border-r border-line bg-panel">
      <div className="flex h-13.25 items-center gap-2 px-5">
        <img src={MainLogo} alt="" className="size-6" />
        <span className="text-[17px] font-semibold tracking-wide text-ink">
          YAYRA
        </span>
      </div>

      <nav className="flex-1 space-y-0.5 px-3 py-2">
        {DASHBOARD_NAV.map(({ label, path, icon: Icon, end }) => (
          <NavLink
            key={path}
            to={path}
            end={end}
            className={({ isActive }) =>
              `flex items-center gap-2.5 rounded-md px-2.5 py-2 text-[13px] transition ${
                isActive
                  ? "bg-brand-soft font-medium text-brand"
                  : "text-body hover:bg-line-soft"
              }`
            }
          >
            <Icon className="size-4 shrink-0" />
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="border-t border-line px-3 pt-3 pb-1">
        <button
          type="button"
          onClick={() => void handleLogout()}
          className="flex w-full cursor-pointer items-center gap-2.5 rounded-md px-2.5 py-2 text-[13px] text-body transition hover:bg-line-soft"
        >
          <LogOut className="size-4 shrink-0" />
          Chiqish
        </button>
      </div>

      <p className="px-5 pt-1 pb-4 text-[11px] text-faint">
        YAYRA boshqaruv paneli
      </p>
    </aside>
  );
}

export default Sidebar;