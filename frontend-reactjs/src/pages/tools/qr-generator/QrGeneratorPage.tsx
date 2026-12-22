import { ToolPageLayout } from "@/shared/components/layouts/ToolPageLayout";
import { RecommendedTools } from "@/shared/components/RecommendedTools";
import { QrCard } from "./components/QrCard";
import { QrControls } from "./components/QrControls";
import { QrPreviewPanel } from "./components/QrPreviewPanel";
import { useQrGenerator } from "./hooks/useQrGenerator";

export default function QrGeneratorPage() {
  const { state, actions } = useQrGenerator();
  const hasText = Boolean(state.config.text.trim());

  return (
    <ToolPageLayout>
      <section className="flex flex-1 flex-col">
        <QrCard
          title="Pembuat Kode QR"
          subtitle="Buat kode QR kustom dari URL atau teks, lalu unduh dalam format PNG atau SVG."
        >
          <QrControls config={state.config} onChange={actions.updateConfig} />
          <QrPreviewPanel
            previewUrl={state.previewUrl}
            hasText={hasText}
            onDownloadPng={actions.downloadPng}
            onDownloadSvg={actions.downloadSvg}
          />
        </QrCard>
        <div className="mt-auto pt-6">
          <RecommendedTools currentPath="/tools/qr-generator" isVisible />
        </div>
      </section>
    </ToolPageLayout>
  );
}
