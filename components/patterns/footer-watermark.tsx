import { cn } from "@/lib/utils/cn";

export interface FooterWatermarkProps {
  text?: string;
  className?: string;
}

/**
 * Approved oversized outlined footer brand watermark ("COSMIC POWERS").
 * Uses Manrope with transparent fill and low-opacity cream outline.
 */
export function FooterWatermark({
  text = "COSMIC POWERS",
  className,
}: FooterWatermarkProps) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "footer-watermark-wrap w-full overflow-hidden text-center select-none",
        className,
      )}
    >
      <span className="footer-watermark block">{text}</span>
    </div>
  );
}
