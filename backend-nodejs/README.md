# SakuKit Backend (Node.js + TypeScript)

Backend API untuk **SakuKit** yang dibangun menggunakan **Express** dan **TypeScript**.

## Fitur & Endpoint

- **Image Processing (`sharp`)**
  - `POST /api/v1/image/convert` — Konversi format gambar (`jpg`, `jpeg`, `png`, `webp`)
  - `POST /api/v1/image/compress-image` — Kompresi gambar dengan parameter `quality` (`1–100`)
  - `POST /api/v1/image/resize-image` — Resize gambar dengan `width` dan `height`
- **Media Downloader (`yt-dlp`) & Proxy**
  - `POST /api/v1/downloader/info` — Ambil metadata & daftar format video dari URL
  - `GET /api/v1/downloader/download` — Stream unduhan media langsung
  - `GET /api/v1/proxy/image` — Proxy gambar eksternal
- **Document Conversion (LibreOffice & Python)**
  - `POST /api/v1/document/office-to-pdf` — Konversi `.doc`, `.docx`, `.ppt`, `.pptx`, `.xls`, `.xlsx` ke `.pdf`
  - `POST /api/v1/document/pdf-to-word` — Konversi `.pdf` ke `.docx`
  - `POST /api/v1/document/pdf-to-powerpoint` — Konversi `.pdf` ke `.pptx`
  - `POST /api/v1/document/pdf-to-excel` — Konversi `.pdf` ke `.xlsx`
- **Healthcheck**
  - `GET /health`

## Prasyarat

- **Node.js** >= 24
- **npm**
- Untuk fitur **Downloader**: `yt-dlp`, `ffmpeg`, `deno`, `aria2`
- Untuk fitur **Konversi Dokumen**:
  - **LibreOffice** (`soffice`)
  - **Python 3** + dependensi di `requirements.txt`:
    ```bash
    pip install -r requirements.txt
    ```

## Menjalankan di Lokal

1. Salin file konfigurasi environment:
   ```bash
   cp .env.example .env
   ```
2. Install dependensi Node.js:
   ```bash
   npm install
   ```
3. Jalankan mode development:
   ```bash
   npm run dev
   ```
4. Build & jalankan mode production:
   ```bash
   npm run build
   npm start
   ```

## Menjalankan dengan Docker

Image Docker sudah mencakup Node.js, LibreOffice, Python 3, `yt-dlp`, dan `ffmpeg`.

```bash
docker build -t toolkits-backend .
docker run -d -p 8080:8080 --env-file .env --restart unless-stopped --name toolkits-backend toolkits-backend
```

## Struktur Proyek

```text
backend-nodejs/
├── main.ts                 # Entry point aplikasi
├── scripts/
│   └── pdf_converter.py    # Helper Python untuk PDF -> Word/PPT/Excel
├── src/
│   ├── config/             # Konfigurasi environment
│   ├── handlers/           # Request handler per modul
│   ├── jobs/               # Pembersihan file sementara berkala
│   ├── middlewares/        # CORS, rate limiter, timeout, logger, upload
│   ├── models/             # Tipe data & interface
│   ├── routes/             # Definisi routing Express
│   ├── services/           # Logika bisnis & pemanggilan CLI eksternal
│   └── utils/              # Helper validasi, response, storage, concurrency
├── Dockerfile
├── package.json
├── requirements.txt
└── tsconfig.json
```
