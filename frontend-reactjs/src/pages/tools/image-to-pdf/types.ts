export type PageSizeOption = "a4" | "fit";

export interface ImageItem {
  id: string;
  file: File;
  previewUrl: string;
}

export type ConvertToPdfResult =
  | { success: true; blob: Blob; fileName: string; pageCount: number }
  | { success: false; error: string };
