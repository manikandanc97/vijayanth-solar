import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils/cn";

interface HeaderLogoProps {
  companyName: string;
  className?: string;
}

/**
 * Brand logo linking to the homepage.
 * Displays the dark green circular crest on light header surfaces without adjacent text.
 */
export function HeaderLogo({ companyName, className }: HeaderLogoProps) {
  return (
    <Link
      href="/"
      aria-label={`${companyName} — Home`}
      className={cn(
        "group inline-flex min-h-touch shrink-0 items-center justify-center rounded-full transition-opacity duration-200 hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring",
        className,
      )}
    >
      <Image
        src="/logos/Vijayan D G.png"
        alt={`${companyName} logo`}
        width={112}
        height={112}
        sizes="112px"
        quality={90}
        preload
        fetchPriority="high"
        className="h-12 w-12 object-contain lg:h-14 lg:w-14"
      />
    </Link>
  );
}
