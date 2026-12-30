export { headerCta, primaryNavigation } from "@/config/navigation";

export const siteConfig = {
  name: "Vidhyan Cosmic Powers",
  projectLabel: "Vijayanth Solar",
  description:
    "Renewable energy corporate website for Vidhyan Cosmic Powers covering solar, wind, and power solutions.",
  url: process.env.NEXT_PUBLIC_SITE_URL || undefined,
  allowIndexing: process.env.NEXT_PUBLIC_ALLOW_INDEXING === "true",
  whatsappNumber: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || null,
} as const;
