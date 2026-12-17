import { IconType } from "react-icons";
import { LuBookmark, LuFlaskConical, LuHouse, LuPackage } from "react-icons/lu";
import { SlQuestion } from "react-icons/sl";

export interface NavLink {
  to: string;
  icon: IconType;
  label: string;
  isAvailable?: boolean;
  section: "main" | "footer";
}

export const SIDEBAR_ITEMS: NavLink[] = [
  {
    to: "/",
    label: "Beranda",
    icon: LuHouse,
    isAvailable: true,
    section: "main",
  },
  {
    to: "/tools",
    label: "Semua Alat",
    icon: LuPackage,
    isAvailable: true,
    section: "main",
  },
  {
    to: "/highlight",
    label: "Highlight",
    icon: LuBookmark,
    isAvailable: true,
    section: "main",
  },
  {
    to: "/changelog",
    label: "Yang Baru",
    icon: LuFlaskConical,
    isAvailable: true,
    section: "footer",
  },
  {
    to: "/help",
    label: "Bantuan & Masukan",
    icon: SlQuestion,
    isAvailable: true,
    section: "footer",
  },
];
