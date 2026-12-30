import Link from "next/link";
import { cn } from "@/lib/utils/cn";

interface HeaderLogoProps {
  companyName: string;
  subtitle?: string;
  className?: string;
}

/**
 * Placeholder wordmark linking to the homepage.
 * NOTE: Official Vidhyan Cosmic Powers SVG logo artwork is pending from the client/Stitch export.
 * Do not replace with a generic icon; swap this markup once the approved SVG asset is available.
 */
export function HeaderLogo({
  companyName,
  subtitle,
  className,
}: HeaderLogoProps) {
  return (
    <Link
      href="/"
      aria-label={`${companyName} — Home`}
      className={cn(
        "group inline-flex min-h-touch shrink-0 items-center gap-2.5 rounded-button px-1 text-forest transition-opacity duration-200 hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring",
        className,
      )}
    >
      <span
        aria-hidden="true"
        className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-button bg-forest font-display text-sm font-bold tracking-tight text-cream"
      >
        VC
      </span>
      <span className="flex flex-col leading-none">
        <span className="font-display text-sm font-bold tracking-tight whitespace-nowrap text-forest sm:text-base">
          {companyName}
        </span>
        {subtitle ? (
          <span className="mt-1 hidden text-xs font-medium tracking-wide whitespace-nowrap text-text-secondary sm:block">
            {subtitle}
          </span>
        ) : null}
      </span>
    </Link>
  );
}
