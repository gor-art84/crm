import {
  ClipboardList,
  GraduationCap,
  Handshake,
  House,
  type LucideIcon,
  Users,
} from "lucide-react";
import type { Role } from "@/generated/graphql";

type NavItem = {
  label: string;
  mobileLabel?: string;
  href: string;
  icon: LucideIcon;
  roles: Role[];
};

const NAV_ITEMS: NavItem[] = [
  {
    href: "/",
    label: "Главная",
    icon: House,
    roles: ["ADMINISTRATOR", "MANAGER", "METHODIST"],
  },
  {
    href: "/deals",
    label: "Сделки",
    icon: Handshake,
    roles: ["ADMINISTRATOR", "MANAGER", "METHODIST"],
  },
  {
    href: "/programs",
    label: "Программы",
    icon: GraduationCap,
    roles: ["ADMINISTRATOR", "METHODIST"],
  },
  {
    href: "/users",
    label: "Пользователи",
    mobileLabel: "Команда",
    icon: Users,
    roles: ["ADMINISTRATOR"],
  },
  {
    href: "/activity-journal",
    label: "Журнал действий",
    mobileLabel: "Журнал",
    icon: ClipboardList,
    roles: ["ADMINISTRATOR"],
  },
];

const isNavItemActive = (item: NavItem, path: string): boolean => {
  if (item.href === "/") {
    return path === "/";
  }
  return path === item.href || path.startsWith(`${item.href}/`);
};

export { isNavItemActive, NAV_ITEMS, type NavItem };
