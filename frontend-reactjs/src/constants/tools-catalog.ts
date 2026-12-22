import { IconType } from "react-icons";
import { FaInstagram, FaTiktok, FaYoutube } from "react-icons/fa6";
import {
  LuFile,
  LuFileCog,
  LuFileSpreadsheet,
  LuFileText,
  LuImage,
  LuPalette,
  LuPresentation,
  LuQrCode,
} from "react-icons/lu";

export type ColorPalette = {
  bg: string;
  icon: string;
};

export interface ListToolsProps {
  id: number;
  title: string;
  category: string;
  description?: string;
  href?: string;
  releaseDate?: string;
  isActive: boolean;
  icon?: IconType;
  palette?: ColorPalette;
}

export interface ToolLink {
  to: string;
  icon: IconType;
  label: string;
  description: string;
  isAvailable?: boolean;
  palette?: ColorPalette;
}

export interface ToolGroup {
  category: string;
  description?: string;
  links: ToolLink[];
}

export const TOOLS_CATALOG: ListToolsProps[] = [
  {
    id: 1,
    title: "Konversi Gambar",
    category: "Konversi",
    description: "Konversikan gambar ke format PNG, JPG, WEBP, SVG.",
    href: "/tools/image-converter",
    releaseDate: "2026-01-24",
    isActive: true,
    icon: LuImage,
    palette: { bg: "#E8F0FE", icon: "#1A73E8" },
  },
  {
    id: 2,
    title: "Pengunduh TikTok",
    category: "Pengunduh",
    description: "Unduh video TikTok tanpa tanda air.",
    href: "/tools/tiktok",
    releaseDate: "2026-01-24",
    isActive: true,
    icon: FaTiktok,
    palette: { bg: "#F1F5F9", icon: "#0F172A" },
  },
  {
    id: 3,
    title: "Pengunduh YouTube",
    category: "Pengunduh",
    description: "Unduh video YouTube tanpa tanda air.",
    href: "/tools/youtube",
    releaseDate: "2026-01-24",
    isActive: true,
    icon: FaYoutube,
    palette: { bg: "#FDEBEC", icon: "#D93025" },
  },
  {
    id: 4,
    title: "Pengunduh Instagram",
    category: "Pengunduh",
    description: "Unduh video Instagram tanpa tanda air.",
    href: "/tools/instagram",
    releaseDate: "2026-01-24",
    isActive: true,
    icon: FaInstagram,
    palette: { bg: "#FCE8F1", icon: "#C13584" },
  },
  {
    id: 6,
    title: "Kompres Gambar",
    category: "Gambar",
    description: "Kompres gambar untuk mengurangi ukuran berkas.",
    href: "/tools/image-compress",
    releaseDate: "2026-01-24",
    isActive: true,
    icon: LuFileCog,
    palette: { bg: "#E6F4EA", icon: "#137333" },
  },
  {
    id: 7,
    title: "Ubah Ukuran Gambar",
    category: "Gambar",
    description: "Atur dimensi, rasio, dan format sesuai kebutuhan.",
    href: "/tools/image-resizer",
    releaseDate: "2026-01-24",
    isActive: true,
    icon: LuImage,
    palette: { bg: "#E0F7FA", icon: "#00838F" },
  },
  {
    id: 8,
    title: "Gabungkan PDF",
    category: "Dokumen",
    description: "Gabungkan beberapa berkas PDF menjadi satu dokumen secara online.",
    href: "/tools/pdf-merge",
    releaseDate: "2026-01-24",
    isActive: true,
    icon: LuFileText,
    palette: { bg: "#FEF7E0", icon: "#EA8600" },
  },
  {
    id: 101,
    title: "Atur Halaman PDF",
    category: "Dokumen",
    description: "Tambahkan nomor halaman otomatis ke seluruh halaman PDF secara online.",
    href: "/tools/pdf-page-number",
    releaseDate: "2026-12-13",
    isActive: true,
    icon: LuFileText,
    palette: { bg: "#FEF7E0", icon: "#EA8600" },
  },

  {
    id: 9,
    title: "Pembuat Kode QR",
    category: "Utilitas",
    description: "Buat kode QR untuk berbagai keperluan.",
    href: "/tools/qr-code-generator",
    releaseDate: "2026-01-24",
    isActive: true,
    icon: LuQrCode,
    palette: { bg: "#E8EAF6", icon: "#3F51B5" },
  },

  {
    id: 11,
    title: "Pemilih Warna",
    category: "Desain",
    description: "Pilih warna dengan mudah.",
    href: "/tools/color-picker",
    releaseDate: "2026-01-24",
    isActive: true,
    icon: LuPalette,
    palette: { bg: "#FCE4EC", icon: "#C2185B" },
  },

  {
    id: 13,
    title: "Pisahkan PDF",
    category: "Dokumen",
    description: "Pisahkan halaman PDF menjadi berkas terpisah secara online.",
    href: "/tools/pdf-split",
    isActive: true,
    icon: LuFileText,
    palette: { bg: "#FEF7E0", icon: "#EA8600" },
  },

  {
    id: 14,
    title: "Kompres PDF",
    category: "Dokumen",
    description: "Perkecil ukuran berkas PDF agar lebih mudah dikirim dan disimpan.",
    href: "/tools/pdf-compress",
    isActive: true,
    icon: LuFileCog,
    palette: { bg: "#FEF7E0", icon: "#EA8600" },
  },

  {
    id: 16,
    title: "Gambar ke PDF",
    category: "Konversi",
    description: "Ubah gambar JPG, PNG, atau WEBP menjadi dokumen PDF.",
    href: "/tools/image-to-pdf",
    isActive: true,
    icon: LuFileText,
    palette: { bg: "#FEF7E0", icon: "#EA8600" },
  },

  {
    id: 21,
    title: "Tanda Air PDF",
    category: "Dokumen",
    description: "Tambahkan watermark pada dokumen PDF.",
    href: "/tools/pdf-watermark",
    isActive: true,
    icon: LuFileText,
    palette: { bg: "#FEF7E0", icon: "#EA8600" },
  },
  {
    id: 22,
    title: "Pembuat Palet Warna",
    category: "Desain",
    description: "Buat kombinasi warna harmonis dari satu warna dasar.",
    href: "/tools/color-palette",
    isActive: true,
    icon: LuPalette,
    palette: { bg: "#FCE4EC", icon: "#C2185B" },
  },
  {
    id: 23,
    title: "PDF ke Gambar",
    category: "Konversi",
    description: "Konversi PDF ke gambar dengan hasil dan kualitas terbaik",
    href: "/tools/pdf-to-image",
    isActive: true,
    icon: LuFile,
    palette: { bg: "#FEF7E0", icon: "#EA8600" },
  },
  {
    id: 24,
    title: "Hapus Latar Belakang",
    category: "Gambar",
    description: "Menghapus background dengan sekali klik, support di berbagai format JPG/PNG/WEBP",
    href: "/tools/background-remover",
    isActive: true,
    icon: LuImage,
    palette: { bg: "#FCE4EC", icon: "#C2185B" },
  },
  {
    id: 25,
    title: "Tanda tangan PDF",
    category: "Dokumen",
    description: "Tambahkan tanda tangan digital pada dokumen PDF.",
    href: "/tools/pdf-sign",
    isActive: true,
    icon: LuFileText,
    palette: { bg: "#FEF7E0", icon: "#EA8600" },
  },
  {
    id: 26,
    title: "PDF ke Word",
    category: "Konversi",
    description: "Konversi PDF ke dokumen Word dengan hasil dan kualitas terbaik.",
    href: "/tools/pdf-to-word",
    isActive: true,
    icon: LuFileText,
    palette: { bg: "#E8F0FE", icon: "#1A73E8" },
  },
  {
    id: 27,
    title: "PDF ke Excel",
    category: "Konversi",
    description: "Konversi PDF ke dokumen Excel dengan hasil dan kualitas terbaik.",
    href: "/tools/pdf-to-excel",
    isActive: true,
    icon: LuFileSpreadsheet,
    palette: { bg: "#E6F4EA", icon: "#137333" },
  },
  {
    id: 28,
    title: "PDF ke PowerPoint",
    category: "Konversi",
    description: "Konversi PDF ke dokumen PowerPoint dengan hasil dan kualitas terbaik.",
    href: "/tools/pdf-to-powerpoint",
    isActive: true,
    icon: LuPresentation,
    palette: { bg: "#FEEFE3", icon: "#D9531E" },
  },
  {
    id: 29,
    title: "Word ke PDF",
    category: "Konversi",
    description: "Konversi dokumen Word ke PDF dengan hasil dan kualitas terbaik.",
    href: "/tools/word-to-pdf",
    isActive: true,
    icon: LuFileText,
    palette: { bg: "#E8F0FE", icon: "#1A73E8" },
  },
  {
    id: 30,
    title: "Excel ke PDF",
    category: "Konversi",
    description: "Konversi dokumen Excel ke PDF dengan hasil dan kualitas terbaik.",
    href: "/tools/excel-to-pdf",
    isActive: true,
    icon: LuFileSpreadsheet,
    palette: { bg: "#E6F4EA", icon: "#137333" },
  },
];
