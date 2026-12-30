import { WhatsAppIcon } from "@/components/icons/whatsapp-icon";
import { cn } from "@/lib/utils/cn";
import type { SocialLink } from "@/types/content";

export interface SocialIconProps {
  id: SocialLink["id"];
  className?: string;
}

/**
 * Shared brand glyph renderer for supported social and messaging channels.
 * Reuses `WhatsAppIcon` for WhatsApp.
 */
export function SocialIcon({ id, className }: SocialIconProps) {
  if (id === "whatsapp") {
    return <WhatsAppIcon className={cn("h-3.5 w-3.5", className)} />;
  }

  if (id === "facebook") {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className={cn("h-3.5 w-3.5", className)}
      >
        <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
      </svg>
    );
  }

  if (id === "instagram") {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className={cn("h-3.5 w-3.5", className)}
      >
        <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
        <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
        <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
      </svg>
    );
  }

  return null;
}
