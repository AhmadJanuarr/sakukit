import fs from "node:fs/promises";
import path from "node:path";

const ZIP_MAGIC = [0x50, 0x4b, 0x03, 0x04]; // .docx, .pptx, .xlsx (OOXML)
const OLE_MAGIC = [0xd0, 0xcf, 0x11, 0xe0]; // .doc, .ppt, .xls (OLE2)
const PDF_MAGIC = [0x25, 0x50, 0x44, 0x46]; // %PDF

async function readMagicBytes(filePath: string, length = 12): Promise<Buffer> {
  const handle = await fs.open(filePath, "r");
  try {
    const buffer = Buffer.alloc(length);
    const { bytesRead } = await handle.read(buffer, 0, length, 0);
    return buffer.subarray(0, bytesRead);
  } finally {
    await handle.close();
  }
}

function startsWithBytes(buf: Buffer, magic: number[]): boolean {
  if (buf.length < magic.length) return false;
  return magic.every((byte, idx) => buf[idx] === byte);
}

export async function validateImageFile(filePath: string): Promise<void> {
  const buf = await readMagicBytes(filePath, 12);
  const isJpeg = buf.length >= 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
  const isPng =
    buf.length >= 8 &&
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47 &&
    buf[4] === 0x0d &&
    buf[5] === 0x0a &&
    buf[6] === 0x1a &&
    buf[7] === 0x0a;
  const isWebp =
    buf.length >= 12 &&
    buf.subarray(0, 4).toString("ascii") === "RIFF" &&
    buf.subarray(8, 12).toString("ascii") === "WEBP";

  if (!isJpeg && !isPng && !isWebp) {
    throw new Error("Tipe file tidak valid atau berbahaya (hanya mendukung JPG, PNG, WEBP)");
  }
}

export async function validatePdfFile(filePath: string, originalName: string): Promise<void> {
  const ext = path.extname(originalName).toLowerCase();
  if (ext !== ".pdf") {
    throw new Error("Ekstensi file harus .pdf");
  }
  const buf = await readMagicBytes(filePath, 4);
  if (!startsWithBytes(buf, PDF_MAGIC)) {
    throw new Error("File bukan dokumen PDF yang valid");
  }
}

export async function validateOfficeFile(
  filePath: string,
  originalName: string,
  allowedExtensions: readonly string[],
): Promise<string> {
  const ext = path.extname(originalName).toLowerCase();
  if (!allowedExtensions.includes(ext)) {
    throw new Error(
      `Ekstensi file tidak didukung. Gunakan: ${allowedExtensions.join(", ")}`,
    );
  }

  const buf = await readMagicBytes(filePath, 4);
  const isModernOffice = [".docx", ".pptx", ".xlsx"].includes(ext);
  const isLegacyOffice = [".doc", ".ppt", ".xls"].includes(ext);

  if (isModernOffice && !startsWithBytes(buf, ZIP_MAGIC)) {
    throw new Error(`File ${ext} tidak valid`);
  }
  if (isLegacyOffice && !startsWithBytes(buf, OLE_MAGIC)) {
    throw new Error(`File ${ext} tidak valid`);
  }

  return ext;
}
