import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils/cn";

const progressFillVariants = cva("transition-all duration-300", {
  variants: {
    tone: {
      forest: "fill-forest",
      success: "fill-success",
      warning: "fill-warning",
      info: "fill-info",
      coral: "fill-coral",
    },
  },
  defaultVariants: {
    tone: "forest",
  },
});

export interface ProgressSegment {
  value: number;
  tone: NonNullable<VariantProps<typeof progressFillVariants>["tone"]>;
}

export interface ProgressProps {
  value?: number;
  max?: number;
  segments?: readonly ProgressSegment[];
  label: string;
  tone?: VariantProps<typeof progressFillVariants>["tone"];
  className?: string;
}

const VIEWBOX_WIDTH = 100;
const VIEWBOX_HEIGHT = 6;

export function Progress({
  value = 0,
  max = 100,
  segments,
  label,
  tone = "forest",
  className,
}: ProgressProps) {
  const safeMax = max > 0 ? max : 100;
  const clampedValue = Math.max(0, Math.min(safeMax, value));

  const computedSegments: {
    x: number;
    width: number;
    tone: ProgressSegment["tone"];
  }[] = [];

  if (segments && segments.length > 0) {
    let cursor = 0;
    for (const seg of segments) {
      const segVal = Math.max(0, seg.value);
      const segWidth = Math.min(
        VIEWBOX_WIDTH - cursor,
        (segVal / safeMax) * VIEWBOX_WIDTH,
      );
      if (segWidth > 0) {
        computedSegments.push({ x: cursor, width: segWidth, tone: seg.tone });
        cursor += segWidth;
      }
    }
  } else {
    const width = (clampedValue / safeMax) * VIEWBOX_WIDTH;
    if (width > 0) {
      computedSegments.push({ x: 0, width, tone: tone ?? "forest" });
    }
  }

  return (
    <svg
      viewBox={`0 0 ${VIEWBOX_WIDTH} ${VIEWBOX_HEIGHT}`}
      preserveAspectRatio="none"
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={safeMax}
      aria-valuenow={
        segments && segments.length > 0
          ? segments.reduce((sum, s) => sum + Math.max(0, s.value), 0)
          : clampedValue
      }
      className={cn(
        "h-1.5 w-full overflow-hidden rounded-full bg-muted",
        className,
      )}
    >
      {computedSegments.map((seg, idx) => (
        <rect
          key={`${seg.tone}-${idx}`}
          x={seg.x}
          y={0}
          width={seg.width}
          height={VIEWBOX_HEIGHT}
          className={progressFillVariants({ tone: seg.tone })}
        />
      ))}
    </svg>
  );
}
