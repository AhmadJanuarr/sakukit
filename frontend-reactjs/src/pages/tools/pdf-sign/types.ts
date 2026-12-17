export type SignatureInputMode = "type" | "draw" | "upload";

export interface SignaturePlacement {
  pageNumber: number;
  xRatio: number;
  yRatio: number;
  widthRatio: number;
}

export type SignPdfResult =
  | { success: true; blob: Blob; fileName: string }
  | { success: false; error: string };
