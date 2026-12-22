FROM node:24-slim AS builder

WORKDIR /app
COPY package*.json ./
RUN npm ci

COPY tsconfig.json main.ts ./
COPY src ./src
RUN npm run build

FROM node:24-slim

WORKDIR /app

# Install system dependencies:
# - ffmpeg, curl, unzip, deno, aria2, yt-dlp (untuk downloader)
# - libreoffice, fonts-noto (untuk konversi Office -> PDF)
# - python3, python3-pip (untuk PDF -> Word/PPT/Excel)
RUN apt-get update && \
    apt-get install -y --no-install-recommends \
      ca-certificates \
      ffmpeg \
      curl \
      unzip \
      aria2 \
      libreoffice \
      fonts-noto-core \
      python3 \
      python3-pip && \
    rm -rf /var/lib/apt/lists/* && \
    curl -fsSL https://deno.land/install.sh | DENO_INSTALL=/usr/local sh && \
    curl -L https://github.com/yt-dlp/yt-dlp/releases/latest/download/yt-dlp -o /usr/local/bin/yt-dlp && \
    chmod a+rx /usr/local/bin/yt-dlp

COPY requirements.txt ./
RUN python3 -m pip install --no-cache-dir --break-system-packages -r requirements.txt

COPY package*.json ./
RUN npm ci --omit=dev

COPY --from=builder /app/dist ./dist
COPY scripts ./scripts

RUN mkdir -p temp/uploads temp/processed temp/compressed temp/resized temp/documents temp/downloads/youtube temp/downloads/instagram temp/downloads/tiktok

EXPOSE 8080

CMD ["node", "dist/main.js"]
