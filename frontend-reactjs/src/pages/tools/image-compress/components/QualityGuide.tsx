import { cn } from "@/shared/utils/class-names";

export const QUALITY_LEVELS = [
  {
    value: 40,
    label: "Rendah",
    description: "Utamakan ukuran kecil. Detail gambar dapat berkurang lebih terlihat.",
  },
  {
    value: 70,
    label: "Sedang",
    description: "Seimbangkan ukuran berkas dan detail gambar. Cocok untuk penggunaan umum.",
  },
  {
    value: 90,
    label: "Tinggi",
    description: "Utamakan detail gambar. Ukuran berkas cenderung lebih besar dibanding level lain.",
  },
];

interface QualityGuideProps {
  id: string;
  isOpen: boolean;
  quality: number;
}

export const QualityGuide = ({ id, isOpen, quality }: QualityGuideProps) => {
  return (
    <div id={id} hidden={!isOpen} className="border-line-strong bg-base-secondary mt-3 rounded-xl border p-3 sm:p-4">
      <h1 className="font-medium">Keterangan :</h1>
      <dl className="mt-3 grid gap-2 sm:grid-cols-3">
        {QUALITY_LEVELS.map((level) => {
          const isSelected = quality === level.value;
          return (
            <div
              key={level.value}
              className={cn(
                "rounded-sm border p-3",
                isSelected ? "border-ink-accent bg-base-accent" : "border-line-light",
              )}
            >
              <dt className="text-ink-primary flex flex-wrap items-center gap-2 text-xs font-medium">
                <span>{level.label}</span>
                {isSelected && <span className="text-ink-accent text-[11px]">Dipilih</span>}
              </dt>
              <dd className="text-ink-secondary mt-1 text-xs leading-5">{level.description}</dd>
            </div>
          );
        })}
      </dl>
      <span className="text-ink-secondary mt-3 pt-3 text-xs">
        Hasil bergantung pada gambar awal. PNG menggunakan kompresi lossless (tanpa mengurangi kualitas), sehingga
        pilihan kualitas ini tidak memengaruhi hasil PNG.
      </span>
    </div>
  );
};
