import { toast } from "sonner";
import { getApiBaseUrl } from "../config/env";
import { InfoResponse } from "../types/downloader_option";
import { ClientFetching } from "../utils/api";

export const useDownloader = () => {
  const handleGetInfo = async (inputURL: string) => {
    const trimmedURL = inputURL.trim();
    if (!trimmedURL) {
      toast.error("Mohon masukkan tautan YouTube terlebih dahulu.");
      return null;
    }

    try {
      const formData = new FormData();
      formData.append("inputURL", trimmedURL);
      const body = await ClientFetching<{ status: number; message: string; data: { info: InfoResponse } }>(
        "downloader/info",
        { method: "POST", body: formData },
      );
      return body.data.info;
    } catch (error) {
      const msg =
        error instanceof Error && error.message
          ? error.message
          : "Gagal mengambil informasi. Silakan periksa koneksi atau coba beberapa saat lagi.";
      toast.error(msg);
      return null;
    }
  };

  const handleDownload = (inputURL: string, formatID: string, extension: string, fileSize: number) => {
    const BASE_URL = getApiBaseUrl();

    const queryParams = new URLSearchParams({
      inputURL,
      format_id: formatID,
      ext: extension,
    });

    if (fileSize && fileSize > 0) {
      queryParams.append("fileSize", Math.round(fileSize).toString());
    }

    const downloadURL = `${BASE_URL}downloader/download?${queryParams.toString()}`;
    const link = document.createElement("a");
    link.href = downloadURL;
    link.setAttribute("download", "");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return {
    handleGetInfo,
    handleDownload,
  };
};
