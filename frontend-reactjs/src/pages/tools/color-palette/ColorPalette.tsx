import { ToolPageLayout } from "@/shared/components/layouts/ToolPageLayout";
import { RecommendedTools } from "@/shared/components/RecommendedTools";
import { PaletteCard } from "./components/PaletteCard";
import { PaletteControls } from "./components/PaletteControls";
import { PaletteCssExport } from "./components/PaletteCssExport";
import { PaletteSwatchGrid } from "./components/PaletteSwatchGrid";
import { PaletteTemplates } from "./components/PaletteTemplates";
import { useColorPalette } from "./hooks/useColorPalette";

export default function ColorPalette() {
  const { state, actions } = useColorPalette();

  return (
    <ToolPageLayout>
      <section className="flex flex-1 flex-col">
        <PaletteCard
          title="Generator Palet Warna"
          subtitle="Buat kombinasi warna harmonis dari satu warna dasar dan salin kode HEX atau CSS-nya."
          footer={
            <PaletteCssExport
              cssCode={state.cssCode}
              onCopyCss={() => actions.copyText("CSS Variables", state.cssCode)}
            />
          }
        >
          <PaletteControls
            baseHex={state.baseHex}
            mode={state.mode}
            onHexChange={actions.setBaseHex}
            onHexInput={actions.setFromHexInput}
            onModeChange={actions.setMode}
            onRandomize={actions.randomize}
          />

          <PaletteTemplates
            activeHex={state.baseHex}
            onSelect={(tpl) => {
              actions.setBaseHex(tpl.hex);
              actions.setMode(tpl.mode);
            }}
          />

          <PaletteSwatchGrid
            swatches={state.swatches}
            onCopyHex={(hex) => actions.copyText(`HEX ${hex}`, hex)}
          />
        </PaletteCard>

        <div className="mt-auto pt-6">
          <RecommendedTools currentPath="/tools/color-palette" isVisible />
        </div>
      </section>
    </ToolPageLayout>
  );
}
