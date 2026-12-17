export type QrErrorCorrection = "L" | "M" | "Q" | "H";

export interface QrConfig {
  text: string;
  size: number;
  fgColor: string;
  bgColor: string;
  errorCorrection: QrErrorCorrection;
}
