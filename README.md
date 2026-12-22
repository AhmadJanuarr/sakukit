# Saku Kit

Platform utilitas digital all-in-one yang menyediakan berbagai alat produktivitas untuk kreator dan pengguna umum—mulai dari manipulasi gambar, pengolahan dokumen PDF, pengunduh media sosial, hingga generator QR Code dan palet warna.

Proyek ini terdiri dari dua bagian utama dalam satu repositori:

- **[backend-nodejs](./backend-nodejs/README.md)** — REST API backend berbasis Node.js (Express + TypeScript) untuk pemrosesan gambar sisi server, konversi dokumen (LibreOffice & Python), proxy gambar, dan pengunduhan media via `yt-dlp`.
- **[frontend-reactjs](./frontend-reactjs/README.md)** — Aplikasi web SPA berbasis React, TypeScript, Vite, dan Tailwind CSS dengan pemrosesan sisi klien (PDF, background removal, QR, warna) serta integrasi ke backend API.

---

## ✨ Fitur Utama

### 🖼️ Image Tools
- **Image Converter** — Konversi format gambar (PNG, JPG, WebP, dll.)
- **Image Compress** — Kompresi ukuran file gambar tanpa mengorbankan kualitas berlebih
- **Image Resizer** — Ubah dimensi/ukuran gambar
- **Background Remover** — Hapus latar belakang gambar secara otomatis di browser
- **Image to PDF** — Gabungkan gambar menjadi dokumen PDF

### 📄 PDF Tools
- **PDF Compress** — Perkecil ukuran file PDF
- **PDF Merge** — Gabungkan beberapa file PDF menjadi satu
- **PDF Split** — Pisahkan halaman PDF menjadi beberapa file
- **PDF to Image** — Ekstrak halaman PDF menjadi gambar
- **PDF Watermark** — Tambahkan watermark teks/gambar pada PDF
- **PDF Page Number** — Tambahkan nomor halaman pada dokumen PDF
- **PDF Sign** — Bubuhkan tanda tangan pada dokumen PDF

### 📥 Media Downloader
- **YouTube Downloader** — Ambil metadata dan unduh video/audio YouTube
- **Instagram Downloader** — Unduh media dari Instagram
- **TikTok Downloader** — Unduh video TikTok

### 🎨 Generator & Color Tools
- **QR Code Generator** — Buat QR Code kustom dengan mudah
- **Color Picker** — Ambil dan konversi kode warna
- **Color Palette** — Eksplorasi dan buat palet warna

---

## 🛠️ Tech Stack

| Layer | Teknologi |
| --- | --- |
| **Frontend** | React 19, TypeScript, Vite 8, Tailwind CSS v4, shadcn/ui, Zustand, React Router 7 |
| **Backend** | Node.js 24+, Express 5, TypeScript, `sharp`, `yt-dlp`, LibreOffice, Python 3 |
| **Client-side Processing** | `pdf-lib`, `pdfjs-dist`, `@imgly/background-removal`, `qrcode`, `jszip` |
| **Deployment** | Docker (Backend), Vercel (Frontend) |

---

## 📁 Struktur Proyek

```text
toolkits/
├── backend-nodejs/          # REST API Backend (Node.js + Express + TypeScript)
│   ├── scripts/             # Helper Python untuk konversi PDF -> Word/PPT/Excel
│   ├── src/                 # Config, handlers, jobs, middlewares, models, routes, services, utils
│   ├── temp/                # Direktori file sementara (uploads, processed, documents, downloads, dll.)
│   ├── Dockerfile
│   ├── main.ts
│   ├── package.json
│   ├── requirements.txt
│   ├── tsconfig.json
│   └── README.md            # Dokumentasi lengkap backend
├── frontend-reactjs/        # Frontend Web App (React + Vite + TypeScript)
│   ├── public/              # Aset statis
│   ├── src/                 # Source code (pages, shared, constants, styles)
│   ├── package.json
│   ├── vercel.json
│   ├── vite.config.ts
│   └── README.md            # Dokumentasi lengkap frontend
├── AGENTS.md                # Pedoman kerja AI Agent
├── GEMINI.md                # Referensi instruksi root
└── README.md                # Dokumentasi utama proyek
```

---

## ⚙️ Prasyarat

Pastikan perangkat Anda sudah terpasang:

- **Node.js** versi `24+` & **npm**
- **yt-dlp** & **ffmpeg** (untuk fitur downloader)
- **LibreOffice** & **Python 3** (untuk fitur konversi dokumen, atau gunakan Docker)
- **Docker** (opsional, untuk menjalankan backend via container)

---

## 🚀 Cara Menjalankan (Development)

### 1. Clone Repository

```bash
git clone https://github.com/maddlabs-id/toolkits.git
cd toolkits
```

### 2. Jalankan Backend (`backend-nodejs`)

```bash
cd backend-nodejs
npm install
cp .env.example .env
# Sesuaikan isi .env (PORT, ALLOWED_ORIGINS, YTDLP_PATH, dll.)
npm run dev
```

Backend akan berjalan di `http://localhost:8080`.

### 3. Jalankan Frontend (`frontend-reactjs`)

Buka terminal baru dari root proyek:

```bash
cd frontend-reactjs
npm install
cp .env.example .env
# Pastikan VITE_BASE_URL=http://localhost:8080/api/v1/
npm run dev
```

Frontend akan berjalan di `http://localhost:5173`.

---

## 📚 Dokumentasi Sub-Proyek

Untuk detail lengkap mengenai endpoint API, konfigurasi environment variables, struktur internal, dan build produksi, silakan baca dokumentasi masing-masing folder:

- 📖 **[Dokumentasi Backend (`backend-nodejs/README.md`)](./backend-nodejs/README.md)**
- 📖 **[Dokumentasi Frontend (`frontend-reactjs/README.md`)](./frontend-reactjs/README.md)**

---

## 🤝 Kontribusi

1. Fork repository ini
2. Buat branch baru (`git checkout -b feature/nama-fitur`)
3. Commit perubahan (`git commit -m "feat: menambahkan fitur X"`)
4. Push ke branch (`git push origin feature/nama-fitur`)
5. Buka Pull Request

---

## 📄 Lisensi

Proyek ini menggunakan lisensi **MIT**.
