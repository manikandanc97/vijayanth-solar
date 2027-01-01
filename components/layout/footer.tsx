import { Mail, MapPin, Phone } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { FooterScrollReveal } from "@/components/animations/footer-scroll-reveal";
import { WhatsAppIcon } from "@/components/icons/whatsapp-icon";
import { BackToTopButton } from "@/components/layout/back-to-top-button";
import { Container } from "@/components/layout/container";
import {
  FooterNavLinks,
  type FooterNavLinkItem,
} from "@/components/layout/footer-nav-links";
import { FooterYear } from "@/components/layout/footer-year";
import { FooterWatermark } from "@/components/patterns/footer-watermark";
import { SolarGridPattern } from "@/components/patterns/solar-grid-pattern";
import { buildWhatsAppDirectLink } from "@/lib/utils/whatsapp";
import {
  getPublicNavigation,
  getPublicSiteSettings,
  getSocialLinks,
} from "@/services/content.service";
import type { SocialLink } from "@/types/content";

/**
 * Maps pending inner-route navigation IDs to real homepage section anchors
 * until the dedicated multi-page routes are implemented.
 */
const PENDING_ROUTE_ANCHORS: Record<string, string> = {
  "nav-about": "/#home-about",
  "nav-businesses": "/#home-businesses",
  "nav-solar-plant": "/#home-businesses",
  "nav-wind-mill": "/#home-businesses",
  "nav-power-sales": "/#home-businesses",
  "nav-projects": "/#home-featured-projects",
  "nav-contact": "/#contact",
};

const LEGAL_LABELS = ["Privacy Policy", "Terms of Use"] as const;

const BUILD_YEAR = 2026;

function resolveNavHref(id: string, href: string, isPendingRoute?: boolean) {
  if (isPendingRoute && PENDING_ROUTE_ANCHORS[id]) {
    return PENDING_ROUTE_ANCHORS[id];
  }
  return href;
}

function SocialGlyph({ id }: { id: SocialLink["id"] }) {
  if (id === "whatsapp") {
    return <WhatsAppIcon className="h-4 w-4" />;
  }
  if (id === "facebook") {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.75}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className="h-4 w-4"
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
        strokeWidth={1.75}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className="h-4 w-4"
      >
        <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
        <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
        <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
      </svg>
    );
  }
  return null;
}

/**
 * Global site footer reproducing the approved Google Stitch design
 * (Home — Desktop `node_3455428337903841302`, Home — Mobile `node_11470006088512614007`).
 * Shares navigation, company info, contact details, and social links with Header and ContactSection.
 */
export async function Footer() {
  const [settings, navigation, socialLinks] = await Promise.all([
    getPublicSiteSettings(),
    getPublicNavigation(),
    getSocialLinks(),
  ]);

  const company = settings?.company ?? {
    id: "site-settings",
    name: "Vidhyan Cosmic Powers",
    brandSubtitle: "",
    tagline: "",
    description: "",
    verified: false,
  };
  const contact = settings?.contact ?? {
    phone: null,
    email: null,
    whatsappNumber: null,
    address: null,
    verified: false,
  };
  const footerLogoSrc = settings?.logoDark?.url || "/logos/Vijayan D B.png";
  const footerLogoAlt = settings?.logoDark?.alt || `${company.name} logo`;
  const watermarkText = (company.name || "COSMIC POWERS").toUpperCase();
  const hasDistinctFooterNav =
    navigation.footer.length > 0 &&
    navigation.footer.some(
      (item) => !navigation.header.some((h) => h.id === item.id),
    );
  const footerLegalItems = hasDistinctFooterNav
    ? navigation.footer.map((item) => ({
        id: item.id,
        label: item.label,
        href: item.href,
        isPendingRoute: item.isPendingRoute,
      }))
    : null;

  const directWhatsApp = buildWhatsAppDirectLink(contact.whatsappNumber);
  const phoneHref = contact.phone
    ? `tel:${contact.phone.replace(/[^\d+]/g, "")}`
    : null;
  const emailHref = contact.email ? `mailto:${contact.email}` : null;

  const primaryNavigation = navigation.header;
  const businessesNav = primaryNavigation.find(
    (item) =>
      item.href === "/businesses" ||
      (item.children && item.children.length > 0),
  );
  const exploreLinkItems: FooterNavLinkItem[] = primaryNavigation
    .filter((item) => item.id !== businessesNav?.id)
    .map((item) => ({
      id: item.id,
      label: item.label,
      href: resolveNavHref(item.id, item.href, item.isPendingRoute),
      routeHref: item.href,
    }));
  const businessLinkItems: FooterNavLinkItem[] = (
    businessesNav?.children ?? []
  ).map((item) => ({
    id: item.id,
    label: item.label,
    href: resolveNavHref(item.id, item.href, item.isPendingRoute),
    routeHref: item.href,
    icon: item.icon,
  }));

  const footerSocials = socialLinks.filter(
    (item) =>
      item.id === "facebook" ||
      item.id === "instagram" ||
      item.id === "whatsapp",
  );

  const orderedSocials: SocialLink[] = ["facebook", "instagram", "whatsapp"]
    .map((id) => footerSocials.find((item) => item.id === id))
    .filter((item): item is SocialLink => Boolean(item));

  return (
    <footer
      id="site-footer"
      className="relative isolate w-full overflow-hidden rounded-none bg-dark pt-12 pb-6 text-cream lg:sticky lg:bottom-0 lg:z-0 lg:pt-12 lg:pb-6"
    >
      {/* Subtle Solar Panel Cell Grid & Vignette (stays anchored behind curtain) */}
      <div
        data-footer-bg=""
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
      >
        <SolarGridPattern variant="dark" />
        <div className="footer-vignette pointer-events-none absolute inset-0" />
      </div>

      <FooterScrollReveal>
        <Container className="flex flex-col gap-8 lg:gap-7">
          {/* Upper Asymmetric Brand & Navigation Grid */}
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10">
            {/* Brand Identity Area */}
            <div
              data-footer-col="brand"
              className="flex flex-col gap-4 lg:col-span-5"
            >
              <Link
                href="/"
                aria-label={`${company.name} — Home`}
                className="group inline-flex min-h-touch items-center self-start rounded-button transition-opacity duration-200 hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
              >
                <Image
                  src={footerLogoSrc}
                  alt={footerLogoAlt}
                  width={192}
                  height={192}
                  sizes="(max-width: 1023px) 160px, 192px"
                  quality={90}
                  className="h-20 w-20 object-contain lg:h-24 lg:w-24"
                />
              </Link>

              <div className="flex flex-col gap-2">
                <p className="text-feature-title font-display font-semibold text-pretty text-cream lg:text-card-title">
                  {company.tagline}
                </p>
                <p className="max-w-md text-body text-pretty text-text-inverse-muted">
                  {company.description}
                </p>
              </div>

              {/* Subtle Geometric Solar & Orbital Linework */}
              <svg
                data-footer-orbit=""
                viewBox="0 0 180 48"
                fill="none"
                aria-hidden="true"
                className="hidden h-9 w-40 lg:block"
              >
                <circle
                  cx="24"
                  cy="24"
                  r="20"
                  className="stroke-cream/25"
                  strokeWidth={1}
                />
                <g className="animate-orbit-slow">
                  <circle
                    cx="24"
                    cy="24"
                    r="11"
                    className="stroke-cream/35"
                    strokeWidth={1}
                    strokeDasharray="3 3"
                  />
                </g>
                <circle cx="24" cy="24" r="4" className="fill-coral" />
                <line
                  x1="56"
                  y1="24"
                  x2="176"
                  y2="24"
                  className="stroke-cream/20"
                  strokeWidth={1}
                />
                <circle cx="176" cy="24" r="2.5" className="fill-coral" />
              </svg>
            </div>

            {/* Navigation & Contact Columns */}
            <div className="grid grid-cols-1 gap-8 lg:col-span-7 lg:grid-cols-12">
              {/* Compact 2-Column Mobile / Split Desktop: Explore & Our Businesses */}
              <div className="grid grid-cols-2 gap-6 border-t border-cream/15 pt-6 lg:col-span-7 lg:grid-cols-7 lg:gap-6 lg:border-t-0 lg:pt-0">
                <nav
                  data-footer-col="explore"
                  aria-label="Footer explore navigation"
                  className="flex flex-col gap-3 lg:col-span-4 lg:gap-4"
                >
                  <h2 className="text-eyebrow font-medium tracking-widest text-coral uppercase">
                    Explore
                  </h2>
                  <FooterNavLinks items={exploreLinkItems} />
                </nav>

                <nav
                  data-footer-col="businesses"
                  aria-label="Footer business categories"
                  className="flex flex-col gap-3 lg:col-span-3 lg:gap-4"
                >
                  <h2 className="text-eyebrow font-medium tracking-widest text-coral uppercase">
                    Our Businesses
                  </h2>
                  <FooterNavLinks items={businessLinkItems} />
                </nav>
              </div>

              {/* Get in Touch & Social Links */}
              <div
                data-footer-col="contact"
                className="flex flex-col gap-4 border-t border-cream/15 pt-6 lg:col-span-5 lg:border-t-0 lg:pt-0"
              >
                <h2 className="text-eyebrow font-medium tracking-widest text-coral uppercase">
                  Get in Touch
                </h2>

                <ul className="flex flex-col gap-3">
                  <li className="flex items-center gap-3 text-body">
                    <Phone
                      className="h-4.5 w-4.5 shrink-0 text-coral"
                      strokeWidth={1.9}
                      aria-hidden="true"
                    />
                    {phoneHref && contact.phone ? (
                      <a
                        href={phoneHref}
                        className="rounded-sm text-cream transition-colors duration-200 hover:text-coral focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
                      >
                        {contact.phone}
                      </a>
                    ) : (
                      <span className="text-text-inverse-muted">
                        Phone number to be updated
                      </span>
                    )}
                  </li>

                  <li className="flex items-center gap-3 text-body">
                    <Mail
                      className="h-4.5 w-4.5 shrink-0 text-coral"
                      strokeWidth={1.9}
                      aria-hidden="true"
                    />
                    {emailHref && contact.email ? (
                      <a
                        href={emailHref}
                        className="rounded-sm break-all text-cream transition-colors duration-200 hover:text-coral focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
                      >
                        {contact.email}
                      </a>
                    ) : (
                      <span className="text-text-inverse-muted">
                        Email to be updated
                      </span>
                    )}
                  </li>

                  <li className="flex items-start gap-3 text-body">
                    <MapPin
                      className="mt-1 h-4.5 w-4.5 shrink-0 text-coral"
                      strokeWidth={1.9}
                      aria-hidden="true"
                    />
                    <span className="text-text-inverse-muted">
                      {contact.address ?? "Office address to be updated"}
                    </span>
                  </li>
                </ul>

                {/* Social Icons: Facebook, Instagram, WhatsApp */}
                <div
                  className="flex items-center gap-3 pt-2"
                  aria-label="Social media channels"
                >
                  {orderedSocials.map((social) => {
                    const resolvedHref =
                      social.id === "whatsapp"
                        ? directWhatsApp.isConfigured
                          ? directWhatsApp.href
                          : social.verified
                            ? social.href
                            : null
                        : social.verified
                          ? social.href
                          : null;

                    if (resolvedHref) {
                      return (
                        <a
                          key={social.id}
                          href={resolvedHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`${company.name} on ${social.label}`}
                          className="inline-flex h-touch w-touch items-center justify-center rounded-full border border-cream/30 text-cream transition-colors duration-200 hover:border-coral hover:text-coral focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
                        >
                          <SocialGlyph id={social.id} />
                        </a>
                      );
                    }

                    return (
                      <span
                        key={social.id}
                        role="img"
                        aria-label={`${social.label} link pending`}
                        title={`${social.label} link will be enabled once verified`}
                        className="inline-flex h-touch w-touch items-center justify-center rounded-full border border-cream/25 text-text-inverse-muted opacity-70"
                      >
                        <SocialGlyph id={social.id} />
                      </span>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* Oversized Outlined Decorative Brand Typography */}
          <div data-footer-watermark="">
            <FooterWatermark text={watermarkText} />
          </div>

          {/* Footer Bottom Bar */}
          <div className="flex flex-col gap-4 lg:gap-5">
            <div
              data-footer-divider=""
              aria-hidden="true"
              className="footer-divider-line h-px w-full"
            />

            <div
              data-footer-bottom=""
              className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between lg:gap-6"
            >
              <p className="order-2 text-supporting text-text-inverse-muted lg:order-1">
                © <FooterYear fallbackYear={BUILD_YEAR} /> {company.name}. All
                rights reserved.
              </p>

              <div className="order-1 flex items-center justify-between gap-4 lg:order-2 lg:justify-end lg:gap-6">
                <div className="flex items-center gap-4 lg:gap-6">
                  {footerLegalItems
                    ? footerLegalItems.map((item) =>
                        item.isPendingRoute ? (
                          <span
                            key={item.id}
                            aria-disabled="true"
                            title={`${item.label} page coming soon`}
                            className="inline-flex min-h-touch items-center text-supporting text-text-inverse-muted opacity-75 lg:min-h-0"
                          >
                            {item.label}
                          </span>
                        ) : (
                          <Link
                            key={item.id}
                            href={item.href}
                            className="inline-flex min-h-touch items-center text-supporting text-text-inverse-muted transition-colors duration-200 hover:text-coral focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring lg:min-h-0"
                          >
                            {item.label}
                          </Link>
                        ),
                      )
                    : LEGAL_LABELS.map((label) => (
                        <span
                          key={label}
                          aria-disabled="true"
                          title={`${label} page coming soon`}
                          className="inline-flex min-h-touch items-center text-supporting text-text-inverse-muted opacity-75 lg:min-h-0"
                        >
                          {label}
                        </span>
                      ))}
                </div>

                <BackToTopButton />
              </div>
            </div>
          </div>
        </Container>
      </FooterScrollReveal>
    </footer>
  );
}
