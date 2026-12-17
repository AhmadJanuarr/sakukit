import type { Area } from "react-easy-crop";

export interface SizePreset {
  id: string;
  label: string;
  category: "umum" | "sosmed" | "pasfoto";
  width: number;
  height: number;
}

export const IMAGE_PRESETS: SizePreset[] = [
  // Umum
  { id: "full-hd", label: "Full HD (16:9)", category: "umum", width: 1920, height: 1080 },
  { id: "hd", label: "HD (16:9)", category: "umum", width: 1280, height: 720 },
  // Media Sosial & Profil
  { id: "ig-square", label: "IG Post (1:1)", category: "sosmed", width: 1080, height: 1080 },
  { id: "ig-portrait", label: "IG Portrait (4:5)", category: "sosmed", width: 1080, height: 1350 },
  { id: "tiktok", label: "TikTok / Story (9:16)", category: "sosmed", width: 1080, height: 1920 },
  { id: "profile", label: "Foto Profil (1:1)", category: "sosmed", width: 512, height: 512 },
  // Pas Foto (300 DPI)
  { id: "pasfoto-2x3", label: "Pas Foto 2×3", category: "pasfoto", width: 236, height: 354 },
  { id: "pasfoto-3x4", label: "Pas Foto 3×4", category: "pasfoto", width: 354, height: 472 },
  { id: "pasfoto-4x6", label: "Pas Foto 4×6", category: "pasfoto", width: 472, height: 709 },
];

export interface TransformOptions {
  rotation: number;
  flipH: boolean;
  flipV: boolean;
}

export async function exportTransformedImage(
  file: File,
  cropPixels: Area | null,
  targetWidth: number,
  targetHeight: number,
  transform: TransformOptions,
): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  try {
    const srcX = cropPixels ? cropPixels.x : 0;
    const srcY = cropPixels ? cropPixels.y : 0;
    const srcW = cropPixels ? cropPixels.width : bitmap.width;
    const srcH = cropPixels ? cropPixels.height : bitmap.height;

    const outW = Math.max(1, Math.round(targetWidth || srcW));
    const outH = Math.max(1, Math.round(targetHeight || srcH));

    const canvas = document.createElement("canvas");
    canvas.width = outW;
    canvas.height = outH;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas context tidak tersedia");

    ctx.save();
    ctx.translate(outW / 2, outH / 2);
    ctx.rotate((transform.rotation * Math.PI) / 180);
    ctx.scale(transform.flipH ? -1 : 1, transform.flipV ? -1 : 1);

    const isRotated90 = Math.abs(transform.rotation % 180) === 90;
    const drawW = isRotated90 ? outH : outW;
    const drawH = isRotated90 ? outW : outH;

    ctx.drawImage(bitmap, srcX, srcY, srcW, srcH, -drawW / 2, -drawH / 2, drawW, drawH);
    ctx.restore();

    const mimeType = file.type || "image/png";
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, mimeType, 0.92));
    if (!blob) throw new Error("Gagal mengekspor gambar.");
    return blob;
  } finally {
    bitmap.close();
  }
}
