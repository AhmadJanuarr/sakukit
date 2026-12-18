# Saku Kit — Frontend

Aplikasi web SPA untuk **Saku Kit** yang menyediakan berbagai utilitas digital (pengolahan gambar, dokumen PDF, media downloader, generator QR Code, dan palet warna) dengan antarmuka modern, responsif, dan cepat.

---

## 🚀 Tech Stack

- **Framework & Build Tool:** React 19, TypeScript, Vite 8
- **Styling & UI:** Tailwind CSS v4, shadcn/ui (`@base-ui/react`), `lucide-react`, `react-icons`, `sonner`
- **Routing & State:** React Router DOM v7, Zustand
- **Pemrosesan Sisi Klien:**
  - **PDF:** `pdf-lib`, `pdfjs-dist`
  - **Gambar & Background Removal:** `@imgly/background-removal`, `react-easy-crop`, `react-dropzone`
  - **Utilitas Lain:** `qrcode`, `jszip`, `next-themes`, `gsap`

---

## ✨ Fitur Utama

- **Image Tools:** Image Converter, Image Compress, Image Resizer, Background Remover, Image to PDF
- **PDF Tools:** PDF Compress, PDF Merge, PDF Split, PDF to Image, PDF Watermark, PDF Page Number, PDF Sign
- **Media Downloader:** YouTube Downloader, Instagram Downloader, TikTok Downloader (terhubung ke `backend-golang`)
- **Generator & Color Tools:** QR Code Generator, Color Picker, Color Palette
- **Halaman Pendukung:** Halaman utama, daftar semua tools (`/tools`), About, Changelog, Help (dengan opsional EmailJS), dan Privacy Policy

---

## 📁 Struktur Folder

```text
frontend-reactjs/
├── public/                  # Aset statis publik
├── src/
│   ├── assets/              # Font & aset lokal
│   ├── constants/           # Konfigurasi situs, katalog tools, changelog, dll.
│   ├── pages/               # Halaman aplikasi
│   │   ├── about/
│   │   ├── changelog/
│   │   ├── help/
│   │   ├── privacy/
│   │   ├── tools/           # Halaman masing-masing tool
│   │   ├── HomePage.tsx
│   │   ├── Loading.tsx
│   │   └── NotFoundPage.tsx
│   ├── shared/              # Komponen reusable, config, hooks, stores, types, utils
│   ├── styles/              # Global CSS & konfigurasi font
│   ├── App.tsx              # Root component & routing
│   └── main.tsx             # Entry point aplikasi
├── .env.example             # Contoh konfigurasi environment variables
├── components.json          # Konfigurasi shadcn/ui
├── index.html               # HTML template
├── package.json
├── tailwind.config.ts
├── tsconfig.json
├── vercel.json              # Konfigurasi routing/deploy Vercel
└── vite.config.ts
```

---

## ⚙️ Prasyarat

- **Node.js** versi `18+` (disarankan LTS)
- **npm**
- **Backend API** (`backend-golang`) berjalan untuk fitur yang membutuhkan pemrosesan server (Image tools tertentu, Media Downloader, dan Image Proxy)

---

## 🔧 Instalasi & Menjalankan

1. Masuk ke direktori frontend:

   ```bash
   cd frontend-reactjs
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

3. Setup environment variables:

   ```bash
   cp .env.example .env
   ```

   Sesuaikan isi `.env` dengan URL backend API Anda.

4. Jalankan development server:

   ```bash
   npm run dev
   ```

   Aplikasi akan berjalan di `http://localhost:5173`.

### Build & Preview Produksi

```bash
npm run build
npm run preview
```

---

## 🔑 Environment Variables

| Variable                   | Deskripsi                                                     | Contoh                                  |
| -------------------------- | ------------------------------------------------------------- | --------------------------------------- |
| `VITE_BASE_URL`            | URL dasar API backend untuk development & fallback            | `http://localhost:8080/api/v1/`         |
| `VITE_PRODUCTION_URL`      | URL API backend khusus build produksi (opsional)              | `https://api-anda.onrender.com/api/v1/` |
| `VITE_EMAILJS_SERVICE_ID`  | Service ID EmailJS untuk halaman Bantuan & Masukan (opsional) | `service_xxxxxxx`                       |
| `VITE_EMAILJS_TEMPLATE_ID` | Template ID EmailJS (opsional)                                | `template_xxxxxxx`                      |
| `VITE_EMAILJS_PUBLIC_KEY`  | Public Key EmailJS (opsional)                                 | `your-public-key`                       |

---

## 🌐 Deployment

Proyek ini sudah dilengkapi `vercel.json` untuk deployment langsung ke **Vercel** (SPA rewrite). Pastikan seluruh environment variables produksi sudah diatur di dashboard Vercel.

---

## 📄 Lisensi

Proyek ini menggunakan lisensi **MIT**.
