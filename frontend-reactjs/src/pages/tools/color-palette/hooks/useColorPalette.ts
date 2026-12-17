import { useCallback, useMemo, useState } from "react";
import { toast } from "sonner";
import { generateRandomHex, normalizeHex } from "@/pages/tools/color-picker/utils/color-converter";
import type { HarmonyMode } from "../types";
import { formatCssVariables, generatePalette } from "../utils/palette-generator";

export const useColorPalette = () => {
  const [baseHex, setBaseHex] = useState("#4F46E5");
  const [mode, setMode] = useState<HarmonyMode>("analogous");

  const swatches = useMemo(() => generatePalette(baseHex, mode), [baseHex, mode]);
  const cssCode = useMemo(() => formatCssVariables(swatches), [swatches]);

  const setFromHexInput = useCallback((raw: string) => {
    const normalized = normalizeHex(raw);
    if (normalized) setBaseHex(normalized);
  }, []);

  const randomize = useCallback(() => {
    setBaseHex(generateRandomHex());
  }, []);

  const copyText = useCallback(async (label: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      toast.success(`${label} disalin!`);
    } catch {
      toast.error("Gagal menyalin ke clipboard.");
    }
  }, []);

  return {
    state: { baseHex, mode, swatches, cssCode },
    actions: {
      setBaseHex,
      setFromHexInput,
      setMode,
      randomize,
      copyText,
    },
  };
};
