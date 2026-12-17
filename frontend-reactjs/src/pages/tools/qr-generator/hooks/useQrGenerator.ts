import { useCallback, useEffect, useState } from "react";
import QRCode from "qrcode";
import { toast } from "sonner";
import { DownloadBlob } from "@/shared/utils/download-file";
import type { QrConfig } from "../types";

const DEFAULT_CONFIG: QrConfig = {
  text: "https://example.com",
  size: 256,
  fgColor: "#111827",
  bgColor: "#FFFFFF",
  errorCorrection: "M",
};

export const useQrGenerator = () => {
  const [config, setConfig] = useState<QrConfig>(DEFAULT_CONFIG);
  const [previewUrl, setPreviewUrl] = useState<string>("");

  const updateConfig = useCallback((patch: Partial<QrConfig>) => {
    setConfig((prev) => ({ ...prev, ...patch }));
  }, []);

  useEffect(() => {
    let cancelled = false;
    const content = config.text.trim();
    if (!content) {
      setPreviewUrl("");
      return;
    }

    QRCode.toDataURL(content, {
      width: config.size,
      margin: 2,
      errorCorrectionLevel: config.errorCorrection,
      color: {
        dark: config.fgColor,
        light: config.bgColor,
      },
    })
      .then((url) => {
        if (!cancelled) setPreviewUrl(url);
      })
      .catch(() => {
        if (!cancelled) setPreviewUrl("");
      });

    return () => {
      cancelled = true;
    };
  }, [config]);

  const downloadPng = useCallback(async () => {
    if (!previewUrl) return;
    try {
      const res = await fetch(previewUrl);
      const blob = await res.blob();
      DownloadBlob(blob, "kode-qr.png");
      toast.success("Kode QR (PNG) berhasil diunduh!");
    } catch {
      toast.error("Gagal mengunduh PNG.");
    }
  }, [previewUrl]);

  const downloadSvg = useCallback(async () => {
    const content = config.text.trim();
    if (!content) return;
    try {
      const svgString = await QRCode.toString(content, {
        type: "svg",
        width: config.size,
        margin: 2,
        errorCorrectionLevel: config.errorCorrection,
        color: {
          dark: config.fgColor,
          light: config.bgColor,
        },
      });
      const blob = new Blob([svgString], { type: "image/svg+xml;charset=utf-8" });
      DownloadBlob(blob, "kode-qr.svg");
      toast.success("Kode QR (SVG) berhasil diunduh!");
    } catch {
      toast.error("Gagal mengunduh SVG.");
    }
  }, [config]);

  return {
    state: { config, previewUrl },
    actions: { updateConfig, downloadPng, downloadSvg },
  };
};
