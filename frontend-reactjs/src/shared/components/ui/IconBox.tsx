import { ColorPalette } from "@/constants/tools-catalog";
import { IconType } from "react-icons";

interface IconBoxProps {
  icon: IconType;
  palette?: ColorPalette;
  className?: string;
}

export const IconBox = ({ icon: Icon, palette, className = "" }: IconBoxProps) => {
  return (
    <div
      className={`bg-base-secondary border-line-strong hidden shrink-0 items-center justify-center rounded-xl border p-1 lg:inline-flex ${className}`}
    >
      <div
        className="flex items-center justify-center rounded-xl p-2.5"
        style={{
          backgroundColor: palette?.bg,
          color: palette?.icon,
        }}
      >
        <Icon className="size-6" />
      </div>
    </div>
  );
};
