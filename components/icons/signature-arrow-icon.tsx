import type { SVGProps } from "react";
import { cn } from "@/lib/utils/cn";

export interface IconProps extends SVGProps<SVGSVGElement> {
  title?: string;
}

/**
 * Approved northeast-facing Signature Arrow icon.
 * Features diagonal shaft, curved flared arrowhead, and rounded stroke ends.
 * Use ONLY where a conventional diagonal CTA arrow would normally appear.
 */
export function SignatureArrowIcon({ className, title, ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.9}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden={title ? undefined : true}
      role={title ? "img" : undefined}
      className={cn("signature-arrow-icon h-5 w-5 shrink-0", className)}
      {...props}
    >
      {title ? <title>{title}</title> : null}
      <path d="M6.5 17.5C9.5 14.5 12.8 11.2 17 7" />
      <path d="M9.5 6.8C12.2 7.2 15 6.9 17.5 6.5C17.1 9 16.8 11.8 17.2 14.5" />
    </svg>
  );
}
