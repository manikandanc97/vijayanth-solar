"use client";

import { Mail, Phone } from "lucide-react";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { SocialIcon } from "@/components/icons/social-icon";
import { cn } from "@/lib/utils/cn";
import { buildWhatsAppDirectLink } from "@/lib/utils/whatsapp";
import type { ContactInfo, SocialLink } from "@/types/content";

export interface HeaderTopBarProps {
  companyName: string;
  contact: ContactInfo;
  socialLinks: SocialLink[];
}

const ORDERED_SOCIAL_IDS: SocialLink["id"][] = [
  "facebook",
  "instagram",
  "whatsapp",
];

function isDarkHeroRoute(pathname: string): boolean {
  return (
    pathname === "/" ||
    pathname === "/about" ||
    pathname.startsWith("/businesses/") ||
    pathname === "/blogs" ||
    pathname.startsWith("/blogs/")
  );
}

/**
 * Transparent desktop contact top bar rendered above the floating navbar.
 * Positioned `absolute` so it integrates cleanly over the page top surface and
 * scrolls away naturally while the navbar remains sticky/fixed via `HeaderShell`.
 * Defaults to Cream text + Coral icons on dark-hero routes (Home, About, Businesses,
 * Blogs), and Forest Green text + Accessible Coral icons on light-surface routes
 * (e.g. 404). Any future inner route with `#home` or `[data-top-surface="dark"]`
 * automatically switches to Cream text + Coral icons as well.
 * Automatically hides any unverified or unconfigured contact/social links.
 */
export function HeaderTopBar({
  companyName,
  contact,
  socialLinks,
}: HeaderTopBarProps) {
  const pathname = usePathname();
  const [hasDarkHero, setHasDarkHero] = useState(() =>
    isDarkHeroRoute(pathname),
  );

  useEffect(() => {
    const checkSurface = () => {
      setHasDarkHero(
        Boolean(document.querySelector('#home, [data-top-surface="dark"]')),
      );
    };

    checkSurface();
  }, [pathname]);

  const linkClassName = cn(
    "inline-flex items-center gap-2 rounded-sm font-sans text-sm leading-none font-medium transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring",
    hasDarkHero
      ? "text-cream hover:text-coral"
      : "text-forest hover:text-coral-accessible",
  );
  const iconClassName = cn(
    "h-4 w-4 shrink-0",
    hasDarkHero ? "text-coral" : "text-coral-accessible",
  );

  const emailHref = contact.email ? `mailto:${contact.email}` : null;
  const phoneHref = contact.phone
    ? `tel:${contact.phone.replace(/[^\d+]/g, "")}`
    : null;
  const directWhatsApp = buildWhatsAppDirectLink(contact.whatsappNumber);

  const orderedSocials = ORDERED_SOCIAL_IDS.map((id) => {
    const item = socialLinks.find((link) => link.id === id);
    if (!item) return null;

    const href =
      item.id === "whatsapp"
        ? directWhatsApp.isConfigured
          ? directWhatsApp.href
          : item.verified
            ? item.href
            : null
        : item.verified
          ? item.href
          : null;

    return { id: item.id, label: item.label, href };
  }).filter(
    (
      item,
    ): item is { id: SocialLink["id"]; label: string; href: string | null } =>
      item !== null,
  );

  const hasContactLinks = Boolean(emailHref || phoneHref);
  const hasSocialLinks = orderedSocials.length > 0;

  if (!hasContactLinks && !hasSocialLinks) {
    return null;
  }

  return (
    <div
      data-header-top-bar="true"
      className="pointer-events-none absolute inset-x-0 top-0 z-40 hidden lg:block lg:px-gutter"
    >
      <div className="mx-auto flex h-10 w-full max-w-site items-center justify-between gap-6 px-6">
        {/* Left: Email and Phone Contact Links */}
        <div className="pointer-events-auto flex items-center gap-6">
          {emailHref && contact.email ? (
            <a href={emailHref} className={linkClassName}>
              <Mail
                className={iconClassName}
                strokeWidth={1.9}
                aria-hidden="true"
              />
              <span>{contact.email}</span>
            </a>
          ) : null}

          {phoneHref && contact.phone ? (
            <a href={phoneHref} className={linkClassName}>
              <Phone
                className={iconClassName}
                strokeWidth={1.9}
                aria-hidden="true"
              />
              <span>{contact.phone}</span>
            </a>
          ) : null}
        </div>

        {/* Right: Social Icons in Compact Coral Containers (links enabled once verified) */}
        {hasSocialLinks ? (
          <div
            className="pointer-events-auto flex items-center gap-2"
            aria-label="Social media channels"
          >
            {orderedSocials.map((social) => {
              if (social.href) {
                return (
                  <a
                    key={social.id}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${companyName} on ${social.label}`}
                    className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-coral text-forest transition-colors duration-200 hover:bg-coral-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
                  >
                    <SocialIcon id={social.id} />
                  </a>
                );
              }

              return (
                <span
                  key={social.id}
                  role="img"
                  aria-label={`${social.label} link pending`}
                  title={`${social.label} link will be enabled once verified`}
                  className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-coral text-forest opacity-85"
                >
                  <SocialIcon id={social.id} />
                </span>
              );
            })}
          </div>
        ) : null}
      </div>
    </div>
  );
}
