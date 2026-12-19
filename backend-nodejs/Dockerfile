# Stage 1: Build TypeScript
FROM node:24-alpine AS builder

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY tsconfig.json main.ts ./
COPY src ./src
RUN npm run build

# Stage 2: Runtime
FROM node:24-alpine

WORKDIR /app

# Install system dependencies:
# - ffmpeg, curl, deno, aria2, yt-dlp (untuk downloader)
# - libreoffice, font-noto (untuk konversi Office -> PDF)
# - python3, py3-pip, gcc, musl-dev, python3-dev (untuk build & jalankan PDF -> Word/PPT/Excel)
RUN apk update && \
    apk add --no-cache \
      ffmpeg \
      curl \
      deno \
      aria2 \
      libreoffice \
      font-noto \
      python3 \
      py3-pip \
      python3-dev \
      gcc \
      musl-dev \
      libffi-dev \
      jpeg-dev \
      zlib-dev && \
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
