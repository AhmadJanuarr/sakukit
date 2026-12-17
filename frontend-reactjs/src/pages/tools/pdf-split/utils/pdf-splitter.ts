import JSZip from "jszip";
import { PDFDocument } from "pdf-lib";
import type { SplitGroup, SplitOutput } from "../types";

const INVALID_FILE_NAME_CHARS = /[\\/:*?"<>|]/g;

export const sanitizeFileName = (name: string, fallback = "potongan"): string =>
  name.replace(INVALID_FILE_NAME_CHARS, "").trim() || fallback;

async function createPdfFromPages(source: PDFDocument, pages: number[]): Promise<Uint8Array> {
  const output = await PDFDocument.create();
  const copiedPages = await output.copyPages(
    source,
    pages.map((page) => page - 1), // pdf-lib memakai indeks 0-based
  );
  copiedPages.forEach((page) => output.addPage(page));
  return output.save();
}

/** 1 group -> file PDF. Lebih dari 1 group -> satu file ZIP. */
export async function splitPdf(file: File, groups: SplitGroup[], outputName: string): Promise<SplitOutput> {
  const source = await PDFDocument.load(await file.arrayBuffer());
  const baseName = sanitizeFileName(outputName);

  const outputs: { name: string; bytes: Uint8Array }[] = [];
  for (const [index, group] of groups.entries()) {
    const name = groups.length === 1 ? `${baseName}.pdf` : `${baseName}-${index + 1}_hal-${group.label}.pdf`;
    outputs.push({ name, bytes: await createPdfFromPages(source, group.pages) });
  }

  if (outputs.length === 1) {
    const [single] = outputs;
    return {
      blob: new Blob([single.bytes as BlobPart], { type: "application/pdf" }),
      fileName: single.name,
      fileCount: 1,
    };
  }

  const zip = new JSZip();
  outputs.forEach(({ name, bytes }) => zip.file(name, bytes));
  return {
    blob: await zip.generateAsync({ type: "blob" }),
    fileName: `${baseName}.zip`,
    fileCount: outputs.length,
  };
}
