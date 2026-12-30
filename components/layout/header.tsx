import Link from "next/link";
import { SignatureArrowIcon } from "@/components/icons/signature-arrow-icon";
import { DesktopNavigation } from "@/components/layout/desktop-navigation";
import { HeaderLogo } from "@/components/layout/header-logo";
import { HeaderShell } from "@/components/layout/header-shell";
import { HeaderTopBar } from "@/components/layout/header-top-bar";
import { MobileNavigation } from "@/components/layout/mobile-navigation";
import { Button } from "@/components/ui/button";
import { headerCta, primaryNavigation } from "@/config/navigation";
import { buildWhatsAppDirectLink } from "@/lib/utils/whatsapp";
import {
  getCompanyInfo,
  getContactInfo,
  getSocialLinks,
} from "@/services/content.service";

/**
 * Global header with a transparent desktop contact top bar above the floating navbar.
 * The top bar scrolls away naturally while HeaderShell smoothly docks the navbar
 * into a full-width sticky bar on scroll.
 * Uses approved Cream surface, Forest Green typography, and Coral CTA default (#FF7867 bg / #174D35 text & icon).
 * Note: Forest Green #174D35 on Coral #FF7867 measures 3.78:1 default / 3.17:1 hover (see docs/DESIGN.md).
 */
export async function Header() {
  const [company, contact, socialLinks] = await Promise.all([
    getCompanyInfo(),
    getContactInfo(),
    getSocialLinks(),
  ]);
  const headerNavigation = primaryNavigation.filter(
    (item) => item.id !== "nav-contact",
  );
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
        companyName={company.name}
        contact={contact}
        socialLinks={socialLinks}
      />

      <HeaderShell hasTopBar={hasTopBar}>
        <HeaderLogo companyName={company.name} />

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
            companyName={company.name}
            contact={contact}
            socialLinks={socialLinks}
          />
        </div>
      </HeaderShell>
    </>
  );
}
