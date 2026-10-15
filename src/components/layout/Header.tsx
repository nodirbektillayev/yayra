import { findActiveNavItem } from "@/config/navigation";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { getInitials } from "@/utils/formatters";
import { useLocation, useNavigate } from "react-router-dom";

const Header = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();

  return (
    <header className="flex h-13.25 shrink-0 items-center justify-between border-b border-line bg-panel px-6">
      <h1 className="text-[17px] font-semibold text-ink">
        {findActiveNavItem(pathname)?.label ?? "Boshqaruv paneli"}
      </h1>

      <button
        type="button"
        onClick={() => navigate("/dashboard/profile")}
        className="flex cursor-pointer items-center gap-2.5 text-right transition hover:opacity-80"
        aria-label="Profil sahifasi"
      >
        <div className="text-right">
          <p className="text-[13px] leading-tight font-semibold text-ink">
            {user?.name ?? "—"}
          </p>
          <p className="text-[12px] leading-tight text-muted">
            {user?.role ?? "—"}
          </p>
        </div>
        <span className="flex size-8 items-center justify-center rounded-full bg-danger-soft text-[11px] font-semibold text-danger">
          {getInitials(user?.name)}
        </span>
      </button>
    </header>
  );
};

export default Header;