export interface SplitConfig {
  selectedPages: number[];
  mergeSelectedPages: boolean;
}

export interface SplitGroup {
  label: string;
  pages: number[];
}

export type SplitPlanResult = { ok: true; groups: SplitGroup[] } | { ok: false; error: string };

export interface SplitOutput {
  blob: Blob;
  fileName: string;
  fileCount: number;
}

export type SplitPdfResult = ({ success: true } & SplitOutput) | { success: false; error: string };
