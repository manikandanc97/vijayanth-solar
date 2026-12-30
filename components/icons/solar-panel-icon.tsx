import type { IconProps } from "@/components/icons/signature-arrow-icon";
import { cn } from "@/lib/utils/cn";

export function SolarPanelIcon({ className, title, ...props }: IconProps) {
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
      <path d="M4.5 14.5L7.5 5.5H16.5L19.5 14.5H4.5Z" />
      <path d="M6 10H18" />
      <path d="M12 5.5V14.5" />
      <path d="M9 14.5L8.2 19" />
      <path d="M15 14.5L15.8 19" />
      <path d="M6.5 19H17.5" />
    </svg>
  );
}
