import { ToolPageLayout } from "@/shared/components/layouts/ToolPageLayout";
import { RecommendedTools } from "@/shared/components/RecommendedTools";
import { ColorFormatList } from "./components/ColorFormatList";
import { ColorPaletteHistory } from "./components/ColorPaletteHistory";
import { ColorPickerCard } from "./components/ColorPickerCard";
import { ColorPreviewPanel } from "./components/ColorPreviewPanel";
import { ColorSliders } from "./components/ColorSliders";
import { useColorPicker } from "./hooks/useColorPicker";

export default function ColorPicker() {
  const { state, actions } = useColorPicker();

  return (
    <ToolPageLayout>
      <section className="flex flex-1 flex-col">
        <ColorPickerCard
          title="Pemilih Warna"
          subtitle="Pilih warna, ubah format HEX / RGB / HSL, dan salin dengan satu klik."
          footer={
            <ColorPaletteHistory
              colors={state.history}
              activeHex={state.hex}
              onSelect={actions.setHex}
            />
          }
        >
          <ColorPreviewPanel
            hex={state.hex}
            contrastText={state.contrastText}
            supportsEyeDropper={state.supportsEyeDropper}
            onNativePick={actions.setHex}
            onPickFromScreen={actions.pickFromScreen}
            onPickRandom={actions.pickRandom}
          />

          <div className="space-y-4">
            <ColorFormatList
              hex={state.hex}
              rgbText={state.rgbText}
              hslText={state.hslText}
              onHexCommit={actions.setFromHexInput}
              onCopy={actions.copyFormat}
            />
            <ColorSliders hsl={state.hsl} onChange={actions.setFromHsl} />
          </div>
        </ColorPickerCard>

        <div className="mt-auto pt-6">
          <RecommendedTools currentPath="/tools/color-picker" isVisible />
        </div>
      </section>
    </ToolPageLayout>
  );
}
