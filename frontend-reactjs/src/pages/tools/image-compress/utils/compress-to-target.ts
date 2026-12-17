export type TargetImageFormat = "jpeg" | "webp" | "png";

async function renderScaledBlob(
  bitmap: ImageBitmap,
  scale: number,
  mimeType: string,
  quality: number,
): Promise<Blob> {
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas context tidak tersedia");

  if (mimeType === "image/jpeg") {
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }

  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, mimeType, quality));
  if (!blob) throw new Error("Gagal mengompres gambar");
  return blob;
}

export async function compressImageToTargetKb(
  file: File,
  targetKb: number,
  format: TargetImageFormat,
  bytesPerKb: 1024 | 1000 = 1024,
): Promise<Blob> {
  const targetBytes = Math.max(1024, targetKb * bytesPerKb);
  const mimeType = `image/${format}`;
  const bitmap = await createImageBitmap(file);

  try {
    let scale = 1;
    let bestBlob: Blob | null = null;

    for (let scaleAttempt = 0; scaleAttempt < 6; scaleAttempt += 1) {
      if (format === "png") {
        const blob = await renderScaledBlob(bitmap, scale, mimeType, 1);
        bestBlob = blob;
        if (blob.size <= targetBytes) return blob;
        scale *= 0.78;
        continue;
      }

      let low = 0.08;
      let high = 0.95;

      for (let i = 0; i < 7; i += 1) {
        const mid = (low + high) / 2;
        const blob = await renderScaledBlob(bitmap, scale, mimeType, mid);
        if (blob.size <= targetBytes) {
          bestBlob = blob;
          low = mid;
        } else {
          high = mid;
        }
      }

      if (bestBlob && bestBlob.size <= targetBytes) {
        return bestBlob;
      }

      const fallbackBlob = await renderScaledBlob(bitmap, scale, mimeType, 0.08);
      bestBlob = fallbackBlob;
      if (fallbackBlob.size <= targetBytes) return fallbackBlob;

      scale *= 0.8;
    }

    return bestBlob!;
  } finally {
    bitmap.close();
  }
}
