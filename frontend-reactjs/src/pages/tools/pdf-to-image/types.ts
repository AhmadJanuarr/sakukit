export type ImageOutputFormat = "png" | "jpeg";

export interface RenderedPageImage {
  pageNumber: number;
  blob: Blob;
  previewUrl: string;
}
