import { createBrowserRouter, Outlet, RouterProvider } from "react-router-dom";
import { Toaster } from "sonner";
import HomePage from "./pages/HomePage";
import NotFoundPage from "./pages/NotFoundPage";
import AboutPage from "./pages/about/AboutPage";
import ChangelogPage from "./pages/changelog/ChangelogPage";
import PrivacyPage from "./pages/privacy/PrivacyPage";
import AllTools from "./pages/tools/AllToolsPage";
import { RootLayout } from "./shared/components/layouts/RootLayout";
import { GlobalModal } from "./shared/components/ui/GlobalModal";

const AppShell = () => {
  return (
    <div className="flex min-h-screen flex-col">
      <GlobalModal />
      <Outlet />
      <Toaster richColors />
    </div>
  );
};

const router = createBrowserRouter([
  {
    element: <AppShell />,
    children: [
      {
        element: <RootLayout />,
        children: [
          { path: "/", element: <HomePage />, handle: { title: "Beranda" } },
          { path: "/about", element: <AboutPage />, handle: { title: "Tentang" } },
          { path: "/privacy", element: <PrivacyPage />, handle: { title: "Privasi" } },
          { path: "/changelog", element: <ChangelogPage />, handle: { title: "Changelog" } },
          {
            path: "/help",
            lazy: async () => {
              const { default: HelpFeedbackPage } = await import("./pages/help/HelpFeedbackPage");
              return { Component: HelpFeedbackPage };
            },
            handle: { title: "Bantuan & Masukan" },
          },
          {
            path: "tools",
            handle: { title: "Semua Alat" },
            children: [
              { index: true, element: <AllTools /> },
              {
                path: "image-converter",
                lazy: async () => {
                  const { default: ImageConverterPage } =
                    await import("./pages/tools/image-converter/ImageConverterPage");
                  return { Component: ImageConverterPage };
                },
                handle: { title: "Konversi Gambar" },
              },
              {
                path: "image-compress",
                lazy: async () => {
                  const { default: ImageCompressPage } = await import("./pages/tools/image-compress/ImageCompressPage");
                  return { Component: ImageCompressPage };
                },
                handle: { title: "Kompres Gambar" },
              },
              {
                path: "image-resizer",
                lazy: async () => {
                  const { default: ImageResizerPage } = await import("./pages/tools/image-resizer/ImageResizerPage");
                  return { Component: ImageResizerPage };
                },
                handle: { title: "Ubah Ukuran Gambar" },
              },
              {
                path: "tiktok",
                lazy: async () => {
                  const { default: TiktokDownloaderPage } = await import("./pages/tools/tiktok/TiktokDownloaderPage");
                  return { Component: TiktokDownloaderPage };
                },
                handle: { title: "TikTok Downloader" },
              },
              {
                path: "youtube",
                lazy: async () => {
                  const { default: YoutubeDownloaderPage } =
                    await import("./pages/tools/youtube/YoutubeDownloaderPage");
                  return { Component: YoutubeDownloaderPage };
                },
                handle: { title: "YouTube Downloader" },
              },
              {
                path: "instagram",
                lazy: async () => {
                  const { default: InstagramDownloaderPage } =
                    await import("./pages/tools/instagram/InstagramDownloaderPage");
                  return { Component: InstagramDownloaderPage };
                },
                handle: { title: "Instagram Downloader" },
              },
              {
                path: "pdf-merge",
                lazy: async () => {
                  const { default: MergePdfPage } = await import("./pages/tools/pdf-merge/MergePdfPage");
                  return { Component: MergePdfPage };
                },
                handle: { title: "Merge PDF" },
              },
              {
                path: "pdf-page-number",
                lazy: async () => {
                  const { default: PdfPageNumber } = await import("./pages/tools/pdf-page-number/PdfPageNumber");
                  return { Component: PdfPageNumber };
                },
                handle: { title: "PDF Page Number" },
              },
              {
                path: "pdf-sign",
                lazy: async () => {
                  const { default: PdfSign } = await import("./pages/tools/pdf-sign/PdfSign");
                  return { Component: PdfSign };
                },
                handle: { title: "Tanda Tangan PDF" },
              },
              {
                path: "background-remover",
                lazy: async () => {
                  const { default: BackgroundRemover } =
                    await import("./pages/tools/background-remover/BackgroundRemover");
                  return { Component: BackgroundRemover };
                },
                handle: { title: "Hapus Background" },
              },
              {
                path: "image-to-pdf",
                lazy: async () => {
                  const { default: ImageToPdf } = await import("./pages/tools/image-to-pdf/ImageToPdf");
                  return { Component: ImageToPdf };
                },
                handle: { title: "Image to PDF" },
              },
              {
                path: "pdf-watermark",
                lazy: async () => {
                  const { default: PdfWatermark } = await import("./pages/tools/pdf-watermark/PdfWatermark");
                  return { Component: PdfWatermark };
                },
                handle: { title: "Watermark PDF" },
              },
              {
                path: "color-picker",
                lazy: async () => {
                  const { default: ColorPicker } = await import("./pages/tools/color-picker/ColorPicker");
                  return { Component: ColorPicker };
                },
                handle: { title: "Pemilih Warna" },
              },
              {
                path: "color-palette",
                lazy: async () => {
                  const { default: ColorPalette } = await import("./pages/tools/color-palette/ColorPalette");
                  return { Component: ColorPalette };
                },
                handle: { title: "Generator Palet Warna" },
              },
              {
                path: "qr-code-generator",
                lazy: async () => {
                  const { default: QrGenerator } = await import("./pages/tools/qr-generator/QrGenerator");
                  return { Component: QrGenerator };
                },
                handle: { title: "Pembuat Kode QR" },
              },
              {
                path: "pdf-compress",
                lazy: async () => {
                  const { default: PdfCompress } = await import("./pages/tools/pdf-compress/PdfCompress");
                  return { Component: PdfCompress };
                },
                handle: { title: "Kompres PDF" },
              },
              {
                path: "pdf-split",
                lazy: async () => {
                  const { default: PdfSplit } = await import("./pages/tools/pdf-split/PdfSplit");
                  return { Component: PdfSplit };
                },
                handle: { title: "Pisah PDF" },
              },
              {
                path: "pdf-to-image",
                lazy: async () => {
                  const { default: PdfToImage } = await import("./pages/tools/pdf-to-image/PdfToImage");
                  return { Component: PdfToImage };
                },
                handle: { title: "PDF to Image" },
              },
              {
                path: "pdf-signature",
                lazy: async () => {
                  const { default: PdfSign } = await import("./pages/tools/pdf-sign/PdfSign");
                  return { Component: PdfSign };
                },
                handle: { title: "Tanda Tangan PDF" },
              },
            ],
          },
          { path: "*", element: <NotFoundPage /> },
        ],
      },
    ],
  },
]);
export default function App() {
  return <RouterProvider router={router} />;
}
