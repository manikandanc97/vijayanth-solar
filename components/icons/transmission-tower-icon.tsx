import type { IconProps } from "@/components/icons/signature-arrow-icon";
import { cn } from "@/lib/utils/cn";

export function TransmissionTowerIcon({
  className,
  title,
  ...props
}: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.7}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden={title ? undefined : true}
      role={title ? "img" : undefined}
      className={cn("h-6 w-6 shrink-0", className)}
      {...props}
    >
      {title ? <title>{title}</title> : null}
      <path d="M12 2.5L6.5 21.5" />
      <path d="M12 2.5L17.5 21.5" />
      <path d="M4.5 8.5H19.5" />
      <path d="M6 13H18" />
      <path d="M8.5 17H15.5" />
      <path d="M9.5 8.5L15.5 13" />
      <path d="M14.5 8.5L8.5 13" />
      <path d="M8 13L15 17" />
      <path d="M16 13L9 17" />
      <path d="M4 21.5H20" />
    </svg>
  );
}
