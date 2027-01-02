import Link from "next/link";
import { SignatureArrowIcon } from "@/components/icons/signature-arrow-icon";
import { DesktopNavigation } from "@/components/layout/desktop-navigation";
import { HeaderLogo } from "@/components/layout/header-logo";
import { HeaderShell } from "@/components/layout/header-shell";
import { HeaderTopBar } from "@/components/layout/header-top-bar";
import { MobileNavigation } from "@/components/layout/mobile-navigation";
import { Button } from "@/components/ui/button";
import { buildWhatsAppDirectLink } from "@/lib/utils/whatsapp";
import { DEFAULT_HEADER_CTA } from "@/services/content/shared";
import {
  getPublicNavigation,
  getPublicSiteSettings,
  getSocialLinks,
} from "@/services/content/site";

/**
 * Global header with a transparent desktop contact top bar above the floating navbar.
 * The top bar scrolls away naturally while HeaderShell smoothly docks the navbar
 * into a full-width sticky bar on scroll.
 * Reads company info, contact details, logos, navigation, and social links from Supabase.
 */
export async function Header() {
  const [settings, navigation, socialLinks] = await Promise.all([
    getPublicSiteSettings(),
    getPublicNavigation(),
    getSocialLinks(),
  ]);

  const companyName = settings?.company.name ?? "Vidhyan Cosmic Powers";
  const contact = settings?.contact ?? {
    phone: null,
    email: null,
    whatsappNumber: null,
    address: null,
    verified: false,
  };
  const headerCtaItem = navigation.header.find(
    (item) => item.href === "/contact",
  );
  const headerNavigation = navigation.header.filter(
    (item) => item.href !== "/contact",
  );
  const headerCta = headerCtaItem
    ? {
        label: headerCtaItem.label,
        href: headerCtaItem.href,
        isPendingRoute: Boolean(headerCtaItem.isPendingRoute),
      }
    : DEFAULT_HEADER_CTA;
  const hasVerifiedSocial = socialLinks.some((link) => {
    if (link.id === "whatsapp") {
      return (
        buildWhatsAppDirectLink(contact.whatsappNumber).isConfigured ||
        Boolean(link.verified && link.href)
      );
    }
    return Boolean(link.verified && link.href);
  });
  const hasTopBar = Boolean(
    contact.email || contact.phone || hasVerifiedSocial,
  );

  return (
    <>
      <HeaderTopBar
        companyName={companyName}
        contact={contact}
        socialLinks={socialLinks}
      />

      <HeaderShell hasTopBar={hasTopBar}>
        <HeaderLogo
          companyName={companyName}
          logoSrc={settings?.logoLight?.url}
          logoAlt={settings?.logoLight?.alt}
        />

        <DesktopNavigation items={headerNavigation} />

        <div className="flex items-center gap-3">
          <div className="hidden lg:block">
            <Button asChild variant="coral">
              <Link href={headerCta.href}>
                <span>{headerCta.label}</span>
                <SignatureArrowIcon className="h-4.5 w-4.5" />
              </Link>
            </Button>
          </div>

          <MobileNavigation
            items={headerNavigation}
            cta={headerCta}
            companyName={companyName}
            contact={contact}
            socialLinks={socialLinks}
          />
        </div>
      </HeaderShell>
    </>
  );
}
