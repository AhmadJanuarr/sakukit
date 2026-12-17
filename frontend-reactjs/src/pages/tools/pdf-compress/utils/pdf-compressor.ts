import { PDFDocument, PDFName, PDFNumber, PDFRawStream } from "pdf-lib";

export type CompressionLevel = "extreme" | "recommended" | "less";

export interface CompressionOption {
  id: CompressionLevel;
  title: string;
  description: string;
}

export interface CompressPDFItemResult {
  fileKey: string;
  originalName: string;
  originalSize: number;
  status: "success" | "error";
  blob?: Blob;
  fileName?: string;
  compressedSize?: number;
  savedPercentage?: number;
  isAlreadyOptimal?: boolean;
  error?: string;
}

interface CompressionConfig {
  reencodeImages: boolean;
  scale: number;
  quality: number;
  stripMetadata: boolean;
}

export const COMPRESSION_OPTIONS: CompressionOption[] = [
  {
    id: "extreme",
    title: "Extreme compression",
    description: "Less quality, high compression",
  },
  {
    id: "recommended",
    title: "Recommended compression",
    description: "Good quality, good compression",
  },
  {
    id: "less",
    title: "Less compression",
    description: "High quality, less compression",
  },
];

const LEVEL_CONFIG: Record<CompressionLevel, CompressionConfig> = {
  extreme: {
    reencodeImages: true,
    scale: 0.65,
    quality: 0.45,
    stripMetadata: true,
  },
  recommended: {
    reencodeImages: true,
    scale: 0.9,
    quality: 0.75,
    stripMetadata: true,
  },
  less: {
    reencodeImages: false,
    scale: 1,
    quality: 1,
    stripMetadata: false,
  },
};

export function getFileKey(file: File): string {
  return `${file.name}-${file.size}-${file.lastModified}`;
}

async function reencodeJpegBytes(
  jpegBytes: Uint8Array,
  scale: number,
  quality: number,
): Promise<{ bytes: Uint8Array; width: number; height: number } | null> {
  const buffer = new ArrayBuffer(jpegBytes.byteLength);
  new Uint8Array(buffer).set(jpegBytes);
  const blob = new Blob([buffer], { type: "image/jpeg" });

  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(blob);
  } catch {
    return null;
  }

  try {
    const targetWidth = Math.max(1, Math.round(bitmap.width * scale));
    const targetHeight = Math.max(1, Math.round(bitmap.height * scale));

    const canvas = document.createElement("canvas");
    canvas.width = targetWidth;
    canvas.height = targetHeight;

    const ctx = canvas.getContext("2d");
    if (!ctx) return null;

    ctx.drawImage(bitmap, 0, 0, targetWidth, targetHeight);

    const compressedBlob = await new Promise<Blob | null>((resolve) => {
      canvas.toBlob(resolve, "image/jpeg", quality);
    });

    if (!compressedBlob) return null;

    const compressedBuffer = await compressedBlob.arrayBuffer();
    return {
      bytes: new Uint8Array(compressedBuffer),
      width: targetWidth,
      height: targetHeight,
    };
  } finally {
    bitmap.close();
  }
}

async function optimizeEmbeddedImages(pdfDoc: PDFDocument, scale: number, quality: number): Promise<void> {
  const indirectObjects = pdfDoc.context.enumerateIndirectObjects();

  for (const [ref, obj] of indirectObjects) {
    if (!(obj instanceof PDFRawStream)) continue;

    const { dict, contents } = obj;
    if (dict.get(PDFName.of("Subtype")) !== PDFName.of("Image")) continue;
    if (dict.get(PDFName.of("Filter")) !== PDFName.of("DCTDecode")) continue;
    if (dict.has(PDFName.of("SMask")) || dict.has(PDFName.of("Mask")) || dict.has(PDFName.of("Decode"))) {
      continue;
    }

    const colorSpace = dict.get(PDFName.of("ColorSpace"));
    if (colorSpace !== PDFName.of("DeviceRGB") && colorSpace !== PDFName.of("DeviceGray")) {
      continue;
    }

    const reencoded = await reencodeJpegBytes(contents, scale, quality);
    if (!reencoded || reencoded.bytes.byteLength >= contents.byteLength) {
      continue;
    }

    dict.set(PDFName.of("Width"), PDFNumber.of(reencoded.width));
    dict.set(PDFName.of("Height"), PDFNumber.of(reencoded.height));
    dict.set(PDFName.of("ColorSpace"), PDFName.of("DeviceRGB"));
    dict.set(PDFName.of("BitsPerComponent"), PDFNumber.of(8));
    dict.set(PDFName.of("Length"), PDFNumber.of(reencoded.bytes.byteLength));

    pdfDoc.context.assign(ref, PDFRawStream.of(dict, reencoded.bytes));
  }
}

export async function compressSinglePDF(file: File, level: CompressionLevel): Promise<CompressPDFItemResult> {
  const fileKey = getFileKey(file);
  const originalBytes = await file.arrayBuffer();
  const originalSize = originalBytes.byteLength;

  let sourceDoc: PDFDocument;
  try {
    sourceDoc = await PDFDocument.load(originalBytes, {
      updateMetadata: false,
    });
  } catch {
    return {
      fileKey,
      originalName: file.name,
      originalSize,
      status: "error",
      error: "File rusak atau terproteksi kata sandi.",
    };
  }

  if (sourceDoc.getPageCount() === 0) {
    return {
      fileKey,
      originalName: file.name,
      originalSize,
      status: "error",
      error: "File PDF tidak memiliki halaman.",
    };
  }

  const config = LEVEL_CONFIG[level];
  let workingDoc: PDFDocument;

  if (config.stripMetadata) {
    workingDoc = await PDFDocument.create();
    const copiedPages = await workingDoc.copyPages(sourceDoc, sourceDoc.getPageIndices());
    copiedPages.forEach((page) => workingDoc.addPage(page));
  } else {
    workingDoc = sourceDoc;
  }

  if (config.reencodeImages) {
    await optimizeEmbeddedImages(workingDoc, config.scale, config.quality);
  }

  const compressedBytes = await workingDoc.save({
    useObjectStreams: true,
    addDefaultPage: false,
  });

  const isAlreadyOptimal = compressedBytes.byteLength >= originalSize;
  const finalBytes = isAlreadyOptimal ? new Uint8Array(originalBytes) : compressedBytes;
  const compressedSize = finalBytes.byteLength;
  const savedPercentage = isAlreadyOptimal
    ? 0
    : Math.max(0, Math.round(((originalSize - compressedSize) / originalSize) * 100));

  const pdfBuffer = new ArrayBuffer(finalBytes.byteLength);
  new Uint8Array(pdfBuffer).set(finalBytes);

  const blob = new Blob([pdfBuffer], { type: "application/pdf" });
  const baseName = file.name.replace(/\.pdf$/i, "");

  return {
    fileKey,
    originalName: file.name,
    originalSize,
    status: "success",
    blob,
    fileName: `${baseName}-compressed.pdf`,
    compressedSize,
    savedPercentage,
    isAlreadyOptimal,
  };
}
