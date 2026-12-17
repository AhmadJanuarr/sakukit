# AGENTS.md — Master Rules & Dev Guidelines (Hemat Token)

Aturan utama lintas AI Agent (Antigravity, Gemini CLI, Claude Code, Cursor, Copilot, Windsurf).

## 1. Gaya Komunikasi & Hemat Token
- Jawab langsung ke inti dalam Bahasa Indonesia tanpa kalimat pembuka/penutup basa-basi.
- Tampilkan bagian kode yang diubah saja beserta baris konteks seperlunya (jangan tulis ulang seluruh isi file).
- Jangan memindai seluruh folder proyek kecuali diminta. Hanya baca file yang disebut di prompt atau terkait langsung dengan error.
- Abaikan folder/file berat: `node_modules/`, `.git/`, `dist/`, `build/`, `.next/`, `coverage/`, `package-lock.json`, `yarn.lock`.

## 2. Alur Kerja Sebelum Coding
- Baca struktur folder, `package.json`, dan pola yang sudah ada sebelum mengubah kode.
- Jangan menebak diam-diam. Sebutkan asumsi, tanyakan jika ragu, dan berhenti jika ada bagian yang membingungkan.
- Untuk tugas bertahap (>2 file), tulis rencana singkat (maksimal 5 poin) beserta cara verifikasinya sebelum eksekusi.

## 3. Prinsip Coding (Sederhana & Bedah)
- **Sederhana dulu:** Tulis kode paling sedikit yang menyelesaikan masalah. Jangan tambah fitur, abstraksi, atau konfigurasi di luar permintaan.
- **Perubahan bedah (surgical):** Sentuh hanya baris yang perlu. Jangan me-refactor atau mengubah format/komentar kode di sekitarnya yang tidak rusak. Hapus import/variabel yang tidak terpakai akibat perubahan sendiri.
- Pakai library yang sudah terpasang; jangan instal dependensi baru tanpa izin.

## 4. Keamanan & Konvensi Standar
- Jangan tulis secret (API key, token, password) di kode/log; gunakan `.env` dan pastikan masuk `.gitignore`.
- Validasi semua input dari luar di sisi server, gunakan query berparameter/ORM, dan jangan bocorkan detail internal di pesan error.
- **Kode:** TypeScript strict (hindari `any`), fungsi kecil satu tugas, nama menjelaskan maksud.
- **UI (jika belum ada desain):** Modern, simpel, clean (latar putih, border tipis 1px, sudut membulat sedang, satu tombol utama per layar, tanpa gradien/glow/bayangan tebal), tangani state kosong/memuat/berhasil/gagal, kontras teks minimal 4.5:1, HTML semantik.
- **Git:** Satu perubahan satu maksud. Jangan commit, push, atau jalankan perintah merusak tanpa diminta.

## 5. Checklist & Laporan Akhir
- Pastikan perubahan sesuai permintaan, bebas secret, dan lolos build/lint/type-check (sebutkan jika belum dijalankan).
- Laporan akhir singkat: (1) File & bagian yang diubah, (2) Cara verifikasi, (3) Asumsi/temuan di luar cakupan yang tidak diubah.
