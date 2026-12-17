import {
  getContrastTextColor,
  hexToRgb,
  hslToRgb,
  rgbToHex,
  rgbToHsl,
} from "@/pages/tools/color-picker/utils/color-converter";
import type { HarmonyMode, PaletteSwatch } from "../types";

const wrapHue = (h: number) => ((h % 360) + 360) % 360;
const clamp = (val: number, min: number, max: number) => Math.max(min, Math.min(max, val));

function makeSwatch(h: number, s: number, l: number, label: string): PaletteSwatch {
  const hex = rgbToHex(hslToRgb({ h: wrapHue(h), s: clamp(s, 5, 95), l: clamp(l, 10, 92) }));
  return { hex, label, contrastText: getContrastTextColor(hex) };
}

export function generatePalette(baseHex: string, mode: HarmonyMode): PaletteSwatch[] {
  const { h, s, l } = rgbToHsl(hexToRgb(baseHex));

  if (mode === "complementary") {
    return [
      makeSwatch(h, s, l - 15, "Gelap"),
      makeSwatch(h, s, l, "Utama"),
      makeSwatch(h, s, l + 18, "Terang"),
      makeSwatch(h + 180, s, l, "Komplemen"),
      makeSwatch(h + 180, s, l + 18, "Komplemen Terang"),
    ];
  }

  if (mode === "analogous") {
    return [
      makeSwatch(h - 40, s, l, "-40°"),
      makeSwatch(h - 20, s, l, "-20°"),
      makeSwatch(h, s, l, "Utama"),
      makeSwatch(h + 20, s, l, "+20°"),
      makeSwatch(h + 40, s, l, "+40°"),
    ];
  }

  if (mode === "triadic") {
    return [
      makeSwatch(h, s, l, "Utama"),
      makeSwatch(h, s, l + 16, "Utama Terang"),
      makeSwatch(h + 120, s, l, "Triadik 1"),
      makeSwatch(h + 240, s, l, "Triadik 2"),
      makeSwatch(h + 240, s, l + 16, "Triadik 2 Terang"),
    ];
  }

  // monochromatic
  return [
    makeSwatch(h, s, l - 24, "900"),
    makeSwatch(h, s, l - 12, "700"),
    makeSwatch(h, s, l, "500 (Utama)"),
    makeSwatch(h, s, l + 14, "300"),
    makeSwatch(h, s, l + 26, "100"),
  ];
}

export function formatCssVariables(swatches: PaletteSwatch[]): string {
  const lines = swatches.map((swatch, index) => `  --color-${index + 1}: ${swatch.hex};`);
  return `:root {\n${lines.join("\n")}\n}`;
}
