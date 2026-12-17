import { useCallback, useMemo, useState } from "react";
import { toast } from "sonner";
import {
  formatHsl,
  formatRgb,
  generateRandomHex,
  getContrastTextColor,
  hexToRgb,
  hslToRgb,
  normalizeHex,
  rgbToHex,
  rgbToHsl,
  type HslColor,
} from "../utils/color-converter";

const PRESET_COLORS = ["#4F46E5", "#0EA5E9", "#10B981", "#F59E0B", "#EF4444", "#EC4899", "#8B5CF6", "#111827"];

interface EyeDropperInstance {
  open: () => Promise<{ sRGBHex: string }>;
}

export const useColorPicker = () => {
  const [hex, setHex] = useState("#4F46E5");
  const [history, setHistory] = useState<string[]>(PRESET_COLORS);

  const rgb = useMemo(() => hexToRgb(hex), [hex]);
  const hsl = useMemo(() => rgbToHsl(rgb), [rgb]);
  const contrastText = useMemo(() => getContrastTextColor(hex), [hex]);
  const supportsEyeDropper = typeof window !== "undefined" && "EyeDropper" in window;

  const commitHex = useCallback((nextHex: string) => {
    setHex(nextHex);
    setHistory((prev) => [nextHex, ...prev.filter((c) => c !== nextHex)].slice(0, 8));
  }, []);

  const setFromHexInput = useCallback(
    (raw: string) => {
      const normalized = normalizeHex(raw);
      if (normalized) commitHex(normalized);
    },
    [commitHex],
  );

  const setFromHsl = useCallback(
    (patch: Partial<HslColor>) => {
      const nextHsl = { ...hsl, ...patch };
      const nextHex = rgbToHex(hslToRgb(nextHsl));
      setHex(nextHex);
    },
    [hsl],
  );

  const pickRandom = useCallback(() => {
    commitHex(generateRandomHex());
  }, [commitHex]);

  const pickFromScreen = useCallback(async () => {
    const EyeDropperCtor = (window as unknown as { EyeDropper?: new () => EyeDropperInstance }).EyeDropper;
    if (!EyeDropperCtor) return;

    try {
      const result = await new EyeDropperCtor().open();
      const normalized = normalizeHex(result.sRGBHex);
      if (normalized) commitHex(normalized);
    } catch {
      // Pengguna membatalkan EyeDropper
    }
  }, [commitHex]);

  const copyFormat = useCallback(async (label: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      toast.success(`${label} disalin: ${value}`);
    } catch {
      toast.error("Gagal menyalin ke clipboard.");
    }
  }, []);

  return {
    state: {
      hex,
      rgb,
      hsl,
      rgbText: formatRgb(rgb),
      hslText: formatHsl(hsl),
      contrastText,
      history,
      supportsEyeDropper,
    },
    actions: {
      setHex: commitHex,
      setFromHexInput,
      setFromHsl,
      pickRandom,
      pickFromScreen,
      copyFormat,
    },
  };
};
