import type { IconProps } from "@/components/icons/signature-arrow-icon";
import { cn } from "@/lib/utils/cn";

/**
 * Recognizable wind turbine icon with three tapered blades, central hub, and tapered tower.
 */
export function WindTurbineIcon({ className, title, ...props }: IconProps) {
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
      <circle cx="12" cy="9.5" r="1.4" fill="currentColor" stroke="none" />
      <path d="M12 8.1C11.4 5.8 11.5 3.6 12 2.2C12.5 3.6 12.6 5.8 12 8.1Z" />
      <path d="M10.8 10.2C8.7 11.4 6.9 12.5 5.4 13.3C6.6 11.8 8.3 10.4 10.8 10.2Z" />
      <path d="M13.2 10.2C15.3 11.4 17.1 12.5 18.6 13.3C17.4 11.8 15.7 10.4 13.2 10.2Z" />
      <path d="M11.3 11L10.4 21.5H13.6L12.7 11" />
      <path d="M7.5 21.5H16.5" />
    </svg>
  );
}
