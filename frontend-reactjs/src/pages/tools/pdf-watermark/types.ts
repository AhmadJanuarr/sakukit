export type WatermarkType = "text" | "image";
export type WatermarkPosition = "center" | "top-left" | "top-right" | "bottom-left" | "bottom-right";

export interface WatermarkConfig {
  type: WatermarkType;
  text: string;
  fontSize: number;
  color: string;
  imageFile: File | null;
  imagePreviewUrl: string | null;
  imageScale: number;
  opacity: number;
  rotation: number;
  position: WatermarkPosition;
}

export type WatermarkPdfResult =
  | { success: true; blob: Blob; fileName: string; pageCount: number }
  | { success: false; error: string };
