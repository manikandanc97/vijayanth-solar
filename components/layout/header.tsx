import Link from "next/link";
import { SignatureArrowIcon } from "@/components/icons/signature-arrow-icon";
import { DesktopNavigation } from "@/components/layout/desktop-navigation";
import { HeaderLogo } from "@/components/layout/header-logo";
import { HeaderShell } from "@/components/layout/header-shell";
import { MobileNavigation } from "@/components/layout/mobile-navigation";
import { Button } from "@/components/ui/button";
import { headerCta, primaryNavigation } from "@/config/navigation";
import { getCompanyInfo } from "@/services/content.service";

/**
 * Global header that floats over the hero at the top and smoothly docks
 * into a full-width sticky bar on scroll via HeaderShell.
 * Uses approved Cream surface, Forest Green typography, and Coral CTA default (#FF7867).
 * Note: Cream #F8F4E8 on Coral #FF7867 measures 2.35:1 contrast; `coral-accessible` is retained as an optional alternative (see docs/DESIGN.md).
 */
export async function Header() {
  const company = await getCompanyInfo();

  return (
    <HeaderShell>
      <HeaderLogo companyName={company.name} subtitle={company.brandSubtitle} />

      <DesktopNavigation items={primaryNavigation} />

      <div className="flex items-center gap-3">
        <div className="hidden lg:block">
          <Button asChild variant="coral">
            <Link href={headerCta.href}>
              <span>{headerCta.label}</span>
              <SignatureArrowIcon className="h-4 w-4" />
            </Link>
          </Button>
        </div>

        <MobileNavigation
          items={primaryNavigation}
          cta={headerCta}
          companyName={company.name}
        />
      </div>
    </HeaderShell>
  );
}
