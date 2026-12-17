import { cn } from "@/shared/utils/class-names";
import type { HarmonyMode } from "../types";

export interface PaletteTemplate {
  name: string;
  hex: string;
  mode: HarmonyMode;
}

const WEBSITE_TEMPLATES: PaletteTemplate[] = [
  // Modern SaaS & Tech
  { name: "SaaS Indigo", hex: "#4F46E5", mode: "analogous" },
  { name: "Linear Dark", hex: "#5E6AD2", mode: "monochromatic" },
  { name: "Vercel Mono", hex: "#171717", mode: "monochromatic" },
  { name: "Stripe Blurple", hex: "#635BFF", mode: "analogous" },
  { name: "Notion Warm", hex: "#37352F", mode: "monochromatic" },
  // Glassmorphism & Aurora
  { name: "Glass Frost", hex: "#38BDF8", mode: "analogous" },
  { name: "Aurora Mint", hex: "#2DD4BF", mode: "analogous" },
  { name: "Glass Violet", hex: "#A855F7", mode: "analogous" },
  { name: "Frosted Sky", hex: "#60A5FA", mode: "monochromatic" },
  { name: "Glass Rose", hex: "#FB7185", mode: "analogous" },
  // Neo-Brutalist & Bold
  { name: "Brutalist Yellow", hex: "#FACC15", mode: "complementary" },
  { name: "Brutalist Lime", hex: "#84CC16", mode: "complementary" },
  { name: "Brutalist Coral", hex: "#FF5A36", mode: "triadic" },
  { name: "Brutalist Cyan", hex: "#06B6D4", mode: "complementary" },
  { name: "Brutalist Magenta", hex: "#D946EF", mode: "triadic" },
  // Minimalist & Editorial
  { name: "Minimalist Slate", hex: "#334155", mode: "monochromatic" },
  { name: "Editorial Cream", hex: "#78716C", mode: "monochromatic" },
  { name: "Swiss Red", hex: "#DC2626", mode: "complementary" },
  { name: "Bauhaus Blue", hex: "#2563EB", mode: "triadic" },
  // Nature & Wellness
  { name: "Eco Emerald", hex: "#10B981", mode: "analogous" },
  { name: "Matcha Sage", hex: "#65A30D", mode: "analogous" },
  { name: "Terracotta Earth", hex: "#C2410C", mode: "analogous" },
  { name: "Forest Pine", hex: "#047857", mode: "monochromatic" },
  // Luxury & Fashion
  { name: "Luxury Gold", hex: "#D97706", mode: "monochromatic" },
  { name: "Midnight Velvet", hex: "#1E1B4B", mode: "monochromatic" },
  { name: "Rose Modern", hex: "#E11D48", mode: "complementary" },
  // Vibrant, Cyberpunk & Pastel
  { name: "Cyberpunk Neon", hex: "#EC4899", mode: "triadic" },
  { name: "Synthwave Purple", hex: "#8B5CF6", mode: "triadic" },
  { name: "Sunset Warm", hex: "#F97316", mode: "analogous" },
  { name: "Oceanic Blue", hex: "#0284C7", mode: "complementary" },
];

interface PaletteTemplatesProps {
  activeHex: string;
  onSelect: (template: PaletteTemplate) => void;
}

export function PaletteTemplates({ activeHex, onSelect }: PaletteTemplatesProps) {
  return (
    <div className="space-y-2">
      <span className="text-ink-secondary block text-xs">Template tema website</span>
      <div className="flex flex-wrap gap-2">
        {WEBSITE_TEMPLATES.map((tpl) => {
          const isActive = tpl.hex === activeHex;
          return (
            <button
              key={tpl.name}
              type="button"
              onClick={() => onSelect(tpl)}
              className={cn(
                "flex cursor-pointer items-center gap-2 rounded-md border px-2.5 py-1.5 text-xs transition",
                isActive
                  ? "border-ink-accent/40 bg-base-accent text-ink-accent"
                  : "border-line-light bg-base-primary text-ink-secondary hover:text-ink-primary",
              )}
            >
              <span
                className="border-line-strong h-3.5 w-3.5 rounded-full border"
                style={{ backgroundColor: tpl.hex }}
              />
              <span>{tpl.name}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
