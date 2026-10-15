import {
  BookOpen,
  Image,
  Layers,
  LayoutPanelLeft,
  Shapes,
  ShieldCheck,
  UserPen,
  UsersRound,
  type LucideIcon,
} from "lucide-react";

export interface NavItem {
  label: string;
  path: string;
  icon: LucideIcon;
  end?: boolean;
}

export const DASHBOARD_NAV: NavItem[] = [
  { label: "Bosh sahifa", path: "/dashboard", icon: LayoutPanelLeft, end: true },
  { label: "Activities", path: "/dashboard/activities", icon: Shapes },
  { label: "Hikoyalar", path: "/dashboard/stories", icon: BookOpen },
  { label: "Kategoriyalar", path: "/dashboard/categories", icon: Layers },
  { label: "Media kutubxona", path: "/dashboard/media-library", icon: Image },
  { label: "Foydalanuvchilar", path: "/dashboard/users", icon: UsersRound },
  { label: "Adminlar", path: "/dashboard/admin", icon: ShieldCheck },
  { label: "Profile", path: "/dashboard/profile", icon: UserPen },
];

/** Joriy yo'lga mos navitem yorlig'i (Header sarlavhasi uchun). */
export function findActiveNavItem(pathname: string): NavItem | undefined {
  return DASHBOARD_NAV.filter(({ path, end }) =>
    end ? pathname === path : pathname === path || pathname.startsWith(`${path}/`),
  ).sort((a, b) => b.path.length - a.path.length)[0];
}