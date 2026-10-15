import { Outlet, NavLink, useNavigate, useLocation } from "react-router-dom";

import {
  BookOpen,
  Image,
  Layers,
  LayoutPanelLeft,
  LogOut,
  Shapes,
  ShieldCheck,
  UsersRound,
} from "lucide-react";
import MainLogo from "@/assets/icons/Logo.png";
import { useAuth } from "@/features/auth/hooks/useAuth";

function DashboardPage() {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const { pathname } = useLocation();

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  const navItems = [
    { label: "Bosh sahifa", path: "/dashboard", icon: LayoutPanelLeft },
    { label: "Activities", path: "/dashboard/activities", icon: Shapes },
    { label: "Hikoyalar", path: "/dashboard/stories", icon: BookOpen },
    { label: "Kategoriyalar", path: "/dashboard/categories", icon: Layers },
    { label: "Media kutubxona", path: "/dashboard/media-library", icon: Image },
    { label: "Foydalanuvchilar", path: "/dashboard/users", icon: UsersRound },
    { label: "Adminlar", path: "/dashboard/admin", icon: ShieldCheck },
  ];
  const currentItem = navItems
    .filter(({ path }) =>
      path === "/dashboard"
        ? pathname === path
        : pathname === path || pathname.startsWith(path + "/"),
    )
    .sort((a, b) => b.path.length - a.path.length)[0];
  return (
    <aside className="flex w-37 shrink-0 flex-col border-r border-[#eeeae6] bg-white px-3 py-4 sm:w-47.5 sm:px-4">
      <div className="flex items-center gap-2 px-2 pb-7">
        <span className="flex size-7 items-center justify-center rounded-lg bg-[#edf3ff] text-[#5b8def]">
          <MainLogo />
        </span>
        <span className="text-[25px] font-medium tracking-wide">YAYRA</span>
      </div>
      <nav className="space-y-1">
        {navItems.map(({ label, path, icon: Icon }) => (
          <NavLink
            key={label}
            to={path}
            end={path === "/dashboard"}
            className={({ isActive }) =>
              `flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-left text-[13px] transition ${isActive ? "bg-[#edf3ff] text-[#3975ed]" : "text-[#575451] hover:bg-[#f7f6f4]"}`
            }
          >
            <span className="w-4 text-center text-sm">
              <Icon className="size-4" />
            </span>
            {label}
          </NavLink>
        ))}
      </nav>
      <button
        onClick={handleLogout}
        className="mt-auto flex items-center gap-2 px-2.5 py-2 text-left text-[14px] text-[#575451] hover:text-[#3975ed]"
      >
        <span className="w-4 text-center text-[14px] text-[#3D3B3A]">
          <LogOut className="size-4" />
        </span>
        Chiqish
      </button>
      <div className="mt-5 border-t border-[#eeeae6] px-2 pt-3 text-[12px] text-[#918c86]">
        YAYRA boshqaruv paneli
      </div>
    </aside>
  );
}

export default DashboardPage;
