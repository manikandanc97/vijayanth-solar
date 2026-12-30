import type { IconProps } from "@/components/icons/signature-arrow-icon";
import { cn } from "@/lib/utils/cn";

export function PowerEnergyIcon({ className, title, ...props }: IconProps) {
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
      <path d="M13 2.5L5.5 13H11.5L10.5 21.5L18.5 11H12.5L13 2.5Z" />
    </svg>
  );
}
