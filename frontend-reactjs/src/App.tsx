import HomePage from "./pages/HomePage";
import NotFoundPage from "./pages/NotFoundPage";
import AboutPage from "./pages/about/AboutPage";
import ChangelogPage from "./pages/changelog/ChangelogPage";
import PrivacyPage from "./pages/privacy/PrivacyPage";
import AllTools from "./pages/tools/AllToolsPage";
import { createBrowserRouter, Outlet, RouterProvider } from "react-router-dom";
import { Toaster } from "sonner";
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
                  const { default: PdfPageNumberPage } =
                    await import("./pages/tools/pdf-page-number/PdfPageNumberPage");
                  return { Component: PdfPageNumberPage };
                },
                handle: { title: "PDF Page Number" },
              },
              {
                path: "pdf-sign",
                lazy: async () => {
                  const { default: PdfSignPage } = await import("./pages/tools/pdf-sign/PdfSignPage");
                  return { Component: PdfSignPage };
                },
                handle: { title: "Tanda Tangan PDF" },
              },
              {
                path: "background-remover",
                lazy: async () => {
                  const { default: BackgroundRemoverPage } =
                    await import("./pages/tools/background-remover/BackgroundRemoverPage");
                  return { Component: BackgroundRemoverPage };
                },
                handle: { title: "Hapus Background" },
              },
              {
                path: "image-to-pdf",
                lazy: async () => {
                  const { default: ImageToPdfPage } = await import("./pages/tools/image-to-pdf/ImageToPdfPage");
                  return { Component: ImageToPdfPage };
                },
                handle: { title: "Image to PDF" },
              },
              {
                path: "pdf-watermark",
                lazy: async () => {
                  const { default: PdfWatermarkPage } = await import("./pages/tools/pdf-watermark/PdfWatermarkPage");
                  return { Component: PdfWatermarkPage };
                },
                handle: { title: "Watermark PDF" },
              },
              {
                path: "color-picker",
                lazy: async () => {
                  const { default: ColorPickerPage } = await import("./pages/tools/color-picker/ColorPickerPage");
                  return { Component: ColorPickerPage };
                },
                handle: { title: "Pemilih Warna" },
              },
              {
                path: "color-palette",
                lazy: async () => {
                  const { default: ColorPalettePage } = await import("./pages/tools/color-palette/ColorPalettePage");
                  return { Component: ColorPalettePage };
                },
                handle: { title: "Generator Palet Warna" },
              },
              {
                path: "qr-code-generator",
                lazy: async () => {
                  const { default: QrGeneratorPage } = await import("./pages/tools/qr-generator/QrGeneratorPage");
                  return { Component: QrGeneratorPage };
                },
                handle: { title: "Pembuat Kode QR" },
              },
              {
                path: "pdf-compress",
                lazy: async () => {
                  const { default: PdfCompressPage } = await import("./pages/tools/pdf-compress/PdfCompressPage");
                  return { Component: PdfCompressPage };
                },
                handle: { title: "Kompres PDF" },
              },
              {
                path: "pdf-split",
                lazy: async () => {
                  const { default: PdfSplitPage } = await import("./pages/tools/pdf-split/PdfSplitPage");
                  return { Component: PdfSplitPage };
                },
                handle: { title: "Pisah PDF" },
              },
              {
                path: "pdf-to-image",
                lazy: async () => {
                  const { default: PdfToImagePage } = await import("./pages/tools/pdf-to-image/PdfToImagePage");
                  return { Component: PdfToImagePage };
                },
                handle: { title: "PDF to Image" },
              },
              {
                path: "pdf-signature",
                lazy: async () => {
                  const { default: PdfSignPage } = await import("./pages/tools/pdf-sign/PdfSignPage");
                  return { Component: PdfSignPage };
                },
                handle: { title: "Tanda Tangan PDF" },
              },
              {
                path: "pdf-to-word",
                lazy: async () => {
                  const { default: PdfToWordPage } = await import("./pages/tools/pdf-to-word/PdfToWordPage");
                  return { Component: PdfToWordPage };
                },
                handle: { title: "PDF ke Word" },
              },
              {
                path: "pdf-to-excel",
                lazy: async () => {
                  const { default: PdfToExcelPage } = await import("./pages/tools/pdf-to-excel/PdfToExcelPage");
                  return { Component: PdfToExcelPage };
                },
                handle: { title: "PDF ke Excel" },
              },
              {
                path: "pdf-to-powerpoint",
                lazy: async () => {
                  const { default: PdfToPowerPointPage } = await import(
                    "./pages/tools/pdf-to-powerpoint/PdfToPowerPointPage"
                  );
                  return { Component: PdfToPowerPointPage };
                },
                handle: { title: "PDF ke PowerPoint" },
              },
              {
                path: "word-to-pdf",
                lazy: async () => {
                  const { default: WordToPdfPage } = await import("./pages/tools/word-to-pdf/WordToPdfPage");
                  return { Component: WordToPdfPage };
                },
                handle: { title: "Word ke PDF" },
              },
              {
                path: "excel-to-pdf",
                lazy: async () => {
                  const { default: ExcelToPdfPage } = await import("./pages/tools/excel-to-pdf/ExcelToPdfPage");
                  return { Component: ExcelToPdfPage };
                },
                handle: { title: "Excel ke PDF" },
              },
            ],
          },
          { path: "*", element: <NotFoundPage /> },
        ],
      },
    ],
  },
  {
    path: "/login",
    lazy: async () => {
      const { default: LoginPage } = await import("./pages/auth/LoginPage");
      return { Component: LoginPage };
    },
    handle: { title: "Masuk" },
  },
  {
    path: "/register",
    lazy: async () => {
      const { default: RegisterPage } = await import("./pages/auth/RegisterPage");
      return { Component: RegisterPage };
    },
    handle: { title: "Daftar" },
  },
]);
export default function App() {
  return <RouterProvider router={router} />;
}
