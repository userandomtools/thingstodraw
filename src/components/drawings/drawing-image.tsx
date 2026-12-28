import Image from "next/image";
import { cn } from "@/lib/cn";
import type { DrawingImage as DrawingImageData } from "@/types/content";

export type DrawingImageVariant =
  | "gallery-thumbnail"
  | "generator-reference"
  | "detail-reference"
  | "category-preview";

export interface DrawingImageProps {
  image: DrawingImageData;
  variant?: DrawingImageVariant;
  eager?: boolean;
  preload?: boolean;
  fetchPriority?: "high" | "low" | "auto";
  quality?: number;
  className?: string;
  imageClassName?: string;
}

const VARIANT_CONFIG: Record<
  DrawingImageVariant,
  { sizes: string; containerClass: string }
> = {
  "gallery-thumbnail": {
    sizes: "(max-width: 639px) 50vw, (max-width: 1023px) 33vw, 25vw",
    containerClass: "rounded-card p-3 sm:p-4",
  },
  "generator-reference": {
    sizes: "(max-width: 639px) 92vw, (max-width: 1023px) 60vw, 480px",
    containerClass: "rounded-card-lg p-4 sm:p-6",
  },
  "detail-reference": {
    sizes: "(max-width: 639px) 92vw, (max-width: 1023px) 75vw, 640px",
    containerClass: "rounded-card-lg p-5 sm:p-8",
  },
  "category-preview": {
    sizes: "(max-width: 639px) 33vw, (max-width: 1023px) 22vw, 180px",
    containerClass: "rounded-card-sm p-2 sm:p-3",
  },
};

/**
 * Reusable Next.js Image wrapper for ThingsToDrawToday illustrations.
 * Reserves square/intrinsic dimensions to prevent layout shift and uses
 * `object-contain` so the full drawing silhouette stays uncropped.
 */
export function DrawingImage({
  image,
  variant = "gallery-thumbnail",
  eager = false,
  preload = false,
  fetchPriority,
  quality,
  className,
  imageClassName,
}: DrawingImageProps) {
  const config = VARIANT_CONFIG[variant];
  const shouldPreload = preload && !eager;

  return (
    <div
      className={cn(
        "relative flex aspect-square w-full min-w-0 items-center justify-center overflow-hidden bg-surface",
        config.containerClass,
        className,
      )}
    >
      <Image
        src={image.src}
        alt={image.alt}
        width={image.width}
        height={image.height}
        sizes={config.sizes}
        quality={quality}
        decoding="async"
        loading={shouldPreload ? undefined : eager ? "eager" : "lazy"}
        preload={shouldPreload || undefined}
        fetchPriority={fetchPriority}
        className={cn("h-full w-full object-contain", imageClassName)}
      />
    </div>
  );
}
