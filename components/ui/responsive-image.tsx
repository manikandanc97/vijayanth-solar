import Image, { type ImageProps } from "next/image";
import { cn } from "@/lib/utils/cn";

export interface ResponsiveImageProps extends ImageProps {
  frameClassName?: string;
}

/**
 * Shared wrapper around next/image for consistent framing, rounded corners,
 * and overflow clipping without arbitrary styling.
 */
export function ResponsiveImage({
  className,
  frameClassName,
  alt,
  quality = 85,
  ...props
}: ResponsiveImageProps) {
  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-media bg-muted",
        frameClassName,
      )}
    >
      <Image
        alt={alt}
        quality={quality}
        className={cn("h-full w-full object-cover", className)}
        {...props}
      />
    </div>
  );
}
