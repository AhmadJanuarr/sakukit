import { useEffect } from "react";
import { useLocation, useMatches } from "react-router-dom";

interface RouteHandle {
  title?: string;
  description?: string;
}

const SITE_NAME = "Saku Kit";
const DEFAULT_TITLE = `${SITE_NAME} — Kumpulan Alat Online Gratis untuk Kreator & Produktivitas`;
const DEFAULT_DESCRIPTION =
  "Saku Kit menyediakan alat online gratis: edit & kompres PDF, konversi & kompres gambar, hapus background, QR code generator, serta downloader TikTok, YouTube, dan Instagram.";

const ROUTE_DESCRIPTIONS: Record<string, string> = {
  "/": DEFAULT_DESCRIPTION,
  "/tools":
    "Jelajahi semua alat online gratis di Saku Kit untuk mengolah gambar, PDF, warna, QR code, dan unduh media.",
  "/tools/image-converter": "Konversi format gambar (PNG, JPG, WebP, dll.) secara cepat dan gratis di Saku Kit.",
  "/tools/image-compress": "Kompres ukuran file gambar tanpa mengurangi kualitas visual secara signifikan.",
  "/tools/image-resizer": "Ubah dimensi dan ukuran gambar sesuai kebutuhan media sosial atau web dengan mudah.",
  "/tools/background-remover": "Hapus background gambar secara otomatis langsung di browser tanpa upload ke server.",
  "/tools/tiktok": "Unduh video TikTok tanpa watermark dengan cepat dan gratis.",
  "/tools/youtube": "Unduh video atau audio YouTube dalam berbagai pilihan resolusi dan format.",
  "/tools/instagram": "Unduh video, reels, dan foto Instagram dengan mudah dan gratis.",
  "/tools/pdf-merge": "Gabungkan beberapa file PDF menjadi satu dokumen secara cepat dan aman.",
  "/tools/pdf-compress": "Perkecil ukuran file PDF agar lebih mudah dikirim dan dibagikan.",
  "/tools/pdf-split": "Pisahkan halaman PDF tertentu menjadi file PDF baru secara instan.",
  "/tools/pdf-to-image": "Ubah setiap halaman dokumen PDF menjadi file gambar PNG atau JPG.",
  "/tools/image-to-pdf": "Gabungkan beberapa gambar menjadi satu file dokumen PDF siap cetak.",
  "/tools/pdf-page-number": "Tambahkan nomor halaman otomatis pada dokumen PDF Anda.",
  "/tools/pdf-watermark": "Berikan watermark teks atau gambar pada dokumen PDF untuk perlindungan hak cipta.",
  "/tools/pdf-sign": "Tambahkan tanda tangan digital pada file PDF langsung dari browser.",
  "/tools/pdf-signature": "Tambahkan tanda tangan digital pada file PDF langsung dari browser.",
  "/tools/color-picker": "Pilih dan salin kode warna HEX, RGB, atau HSL dengan akurat.",
  "/tools/color-palette": "Buat kombinasi palet warna harmonis untuk kebutuhan desain UI dan branding.",
  "/tools/qr-code-generator": "Buat QR code kustom untuk tautan, teks, atau kontak secara gratis.",
  "/about": "Kenali lebih dekat Saku Kit dan misi kami menyediakan alat produktivitas gratis.",
  "/privacy": "Kebijakan privasi Saku Kit terkait keamanan data dan pemrosesan file pengguna.",
  "/changelog": "Catatan pembaruan fitur dan perbaikan terbaru di Saku Kit.",
  "/help": "Pusat bantuan, pertanyaan umum, dan formulir masukan untuk Saku Kit.",
};

function upsertMetaTag(attr: "name" | "property", key: string, content: string) {
  let element = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!element) {
    element = document.createElement("meta");
    element.setAttribute(attr, key);
    document.head.appendChild(element);
  }
  element.setAttribute("content", content);
}

function upsertCanonical(href: string) {
  let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!link) {
    link = document.createElement("link");
    link.setAttribute("rel", "canonical");
    document.head.appendChild(link);
  }
  link.setAttribute("href", href);
}

/** Mengelola title, meta description, Open Graph, dan canonical URL secara dinamis per route. */
export function useDocumentMeta() {
  const { pathname } = useLocation();
  const matches = useMatches();

  useEffect(() => {
    const activeMatch = [...matches].reverse().find((m) => (m.handle as RouteHandle | undefined)?.title);
    const routeTitle = (activeMatch?.handle as RouteHandle | undefined)?.title;

    const fullTitle = pathname === "/" || !routeTitle ? DEFAULT_TITLE : `${routeTitle} — ${SITE_NAME}`;
    const description =
      (activeMatch?.handle as RouteHandle | undefined)?.description ??
      ROUTE_DESCRIPTIONS[pathname] ??
      DEFAULT_DESCRIPTION;
    const canonicalUrl = `${window.location.origin}${pathname}`;

    document.title = fullTitle;
    upsertMetaTag("name", "description", description);
    upsertMetaTag("property", "og:title", fullTitle);
    upsertMetaTag("property", "og:description", description);
    upsertMetaTag("property", "og:url", canonicalUrl);
    upsertMetaTag("name", "twitter:title", fullTitle);
    upsertMetaTag("name", "twitter:description", description);
    upsertCanonical(canonicalUrl);
  }, [pathname, matches]);
}
