import { ENV } from "@/shared/config/env";
import { cn } from "@/shared/utils/class-names";
import { HTMLAttributes, ImgHTMLAttributes } from "react";

interface PreviewThumbnailProps extends HTMLAttributes<HTMLDivElement> {
  src?: string;
  alt?: string;
  useProxy?: boolean;
  referrerPolicy?: ImgHTMLAttributes<HTMLImageElement>["referrerPolicy"];
}

export const MediaPreviewThumbnail = ({
  className,
  src,
  alt,
  useProxy = false,
  referrerPolicy,
  ...props
}: PreviewThumbnailProps) => {
  const imageSrc = src && useProxy ? `${ENV.API_BASE_URL}proxy/image?url=${encodeURIComponent(src)}` : src;

  return (
    <div className="b flex w-full shrink-0 items-start sm:w-auto md:max-w-2xl" {...props}>
      <div className="border-line-strong shadow-card relative flex aspect-video w-full items-center justify-center overflow-hidden rounded-xl border bg-black/5 md:max-w-xl dark:bg-white/5">
        {imageSrc ? (
          <img src={imageSrc} alt={alt} className="h-full w-full object-fill" referrerPolicy={referrerPolicy} />
        ) : (
          <div className="bg-base-secondary h-full w-full animate-pulse" />
        )}
      </div>
    </div>
  );
};
