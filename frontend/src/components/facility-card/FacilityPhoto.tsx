import { HouseIcon } from "../icons";

interface FacilityPhotoProps {
  imageUrl: string | null;
  name: string;
  className?: string;
}

export function FacilityPhoto({ imageUrl, name, className }: FacilityPhotoProps) {
  if (imageUrl === null) {
    return (
      <div
        className={`flex flex-col items-center justify-center gap-1 bg-mint-strong ${className ?? ""}`}
      >
        <HouseIcon aria-hidden="true" className="size-6 text-forest" />
        <span className="text-xs text-forest">No photo yet</span>
      </div>
    );
  }
  return (
    <img
      src={imageUrl}
      alt={name}
      className={`object-cover ${className ?? ""}`}
    />
  );
}
