import { useEffect, useState } from "react";
import Cropper, { type Area } from "react-easy-crop";

interface ImagePreviewProps {
  file: File;
  targetWidth?: number;
  targetHeight?: number;
  rotation?: number;
  flipH?: boolean;
  flipV?: boolean;
  onCropComplete: (croppedArea: Area, croppedAreaPixels: Area) => void;
}

export const ImagePreview = ({
  file,
  targetHeight,
  targetWidth,
  rotation = 0,
  flipH = false,
  flipV = false,
  onCropComplete,
}: ImagePreviewProps) => {
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [imageUrl, setImageUrl] = useState<string>("");

  useEffect(() => {
    const url = URL.createObjectURL(file);
    setImageUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const ratio = targetWidth && targetHeight ? targetWidth / targetHeight : 1;

  return (
    <div
      className="bg-base-primary relative h-full min-h-[320px] w-full overflow-hidden rounded-lg"
      style={{
        transform: `scaleX(${flipH ? -1 : 1}) scaleY(${flipV ? -1 : 1})`,
      }}
    >
      {imageUrl ? (
        <Cropper
          image={imageUrl}
          crop={crop}
          zoom={zoom}
          rotation={rotation}
          aspect={ratio}
          onCropChange={setCrop}
          onZoomChange={setZoom}
          onCropComplete={onCropComplete}
        />
      ) : null}
    </div>
  );
};
