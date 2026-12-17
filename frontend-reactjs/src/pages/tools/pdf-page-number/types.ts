export type PageNumberPosition =
  | "top-left"
  | "top-center"
  | "top-right"
  | "bottom-left"
  | "bottom-center"
  | "bottom-right";

export type PageNumberFormat = "number" | "of-total" | "label";

export interface PageNumberConfig {
  position: PageNumberPosition;
  format: PageNumberFormat;
  startFrom: number;
  skipFirstPage: boolean;
  fontSize: number;
  color: string;
}

export type PageNumberResult =
  | { success: true; blob: Blob; fileName: string; pageCount: number }
  | { success: false; error: string };
