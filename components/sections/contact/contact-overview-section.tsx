import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { FadeIn } from "@/components/animations/fade-in";
import { StaggerReveal } from "@/components/animations/stagger-reveal";
import { SocialIcon } from "@/components/icons/social-icon";
import { Container } from "@/components/layout/container";
import { Section } from "@/components/layout/section";
import { SectionHeading } from "@/components/layout/section-heading";
import { EnquiryForm } from "@/components/sections/home/enquiry-form";
import { MOTION_PRESETS } from "@/lib/animations/presets";
import { buildWhatsAppDirectLink } from "@/lib/utils/whatsapp";
import type { ContactPageContent, SocialLink } from "@/types/content";

export interface ContactOverviewSectionProps {
  content: ContactPageContent["overview"];
}

const SOCIAL_ORDER: readonly SocialLink["id"][] = [
  "facebook",
  "instagram",
  "whatsapp",
];

/**
 * Contact Us Section 02 — Two-column Contact Overview.
 * Left: compact structured contact cards (Phone, Email, Address, Working Hours) + social links.
 * Right: Forest Green enquiry card reusing the shared EnquiryForm component.
 */
export function ContactOverviewSection({
  content,
}: ContactOverviewSectionProps) {
  const { contact, socialLinks } = content;
  const directWhatsApp = buildWhatsAppDirectLink(contact.whatsappNumber);

  const phoneHref = contact.phone
    ? `tel:${contact.phone.replace(/[^\d+]/g, "")}`
    : null;
  const emailHref = contact.email ? `mailto:${contact.email}` : null;

  const orderedSocials = SOCIAL_ORDER.map((id) =>
    socialLinks.find((item) => item.id === id),
  ).filter((item): item is SocialLink => Boolean(item));

  return (
    <Section
      id={content.id}
      surface="cream"
      spacing="default"
      aria-labelledby={`${content.id}-heading`}
      className="rounded-none"
    >
      <Container>
        <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Column: Contact Details & Social Channels */}
          <div className="flex flex-col gap-8 lg:col-span-5">
            <SectionHeading
              as="h2"
              id={`${content.id}-heading`}
              eyebrow={content.eyebrow}
              title={content.heading}
              accent={content.headingAccent}
              description={content.description}
              layout="left"
              surface="light"
            />

            <StaggerReveal
              selector="[data-contact-card]"
              stagger={MOTION_PRESETS.stagger.column}
              distance={MOTION_PRESETS.distance.subtle}
              className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-1"
            >
              {/* Phone */}
              <div
                data-contact-card="phone"
                className="flex items-start gap-4 rounded-card border border-subtle bg-muted p-4 transition-colors duration-200 hover:border-forest/30 lg:p-5"
              >
                <span
                  aria-hidden="true"
                  className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-subtle bg-cream text-forest"
                >
                  <Phone className="h-4.5 w-4.5" strokeWidth={1.8} />
                </span>
                <div className="flex min-w-0 flex-col gap-0.5">
                  <span className="text-eyebrow text-forest">Phone</span>
                  {phoneHref && contact.phone ? (
                    <a
                      href={phoneHref}
                      className="text-body font-medium text-dark transition-colors duration-200 hover:text-forest hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
                    >
                      {contact.phone}
                    </a>
                  ) : (
                    <span className="text-supporting text-text-secondary">
                      Phone number to be updated
                    </span>
                  )}
                </div>
              </div>

              {/* Email */}
              <div
                data-contact-card="email"
                className="flex items-start gap-4 rounded-card border border-subtle bg-muted p-4 transition-colors duration-200 hover:border-forest/30 lg:p-5"
              >
                <span
                  aria-hidden="true"
                  className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-subtle bg-cream text-forest"
                >
                  <Mail className="h-4.5 w-4.5" strokeWidth={1.8} />
                </span>
                <div className="flex min-w-0 flex-col gap-0.5">
                  <span className="text-eyebrow text-forest">Email</span>
                  {emailHref && contact.email ? (
                    <a
                      href={emailHref}
                      className="text-body font-medium break-all text-dark transition-colors duration-200 hover:text-forest hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
                    >
                      {contact.email}
                    </a>
                  ) : (
                    <span className="text-supporting text-text-secondary">
                      Email to be updated
                    </span>
                  )}
                </div>
              </div>

              {/* Office Address */}
              <div
                data-contact-card="address"
                className="flex items-start gap-4 rounded-card border border-subtle bg-muted p-4 transition-colors duration-200 hover:border-forest/30 lg:p-5"
              >
                <span
                  aria-hidden="true"
                  className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-subtle bg-cream text-forest"
                >
                  <MapPin className="h-4.5 w-4.5" strokeWidth={1.8} />
                </span>
                <div className="flex min-w-0 flex-col gap-0.5">
                  <span className="text-eyebrow text-forest">
                    Office Address
                  </span>
                  <span className="text-supporting text-text-secondary">
                    {contact.address ?? "Office address to be updated"}
                  </span>
                </div>
              </div>

              {/* Working Hours */}
              <div
                data-contact-card="hours"
                className="flex items-start gap-4 rounded-card border border-subtle bg-muted p-4 transition-colors duration-200 hover:border-forest/30 lg:p-5"
              >
                <span
                  aria-hidden="true"
                  className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-subtle bg-cream text-forest"
                >
                  <Clock className="h-4.5 w-4.5" strokeWidth={1.8} />
                </span>
                <div className="flex min-w-0 flex-col gap-0.5">
                  <span className="text-eyebrow text-forest">
                    {content.workingHoursLabel}
                  </span>
                  <span className="text-supporting text-text-secondary">
                    {content.workingHoursValue}
                  </span>
                </div>
              </div>
            </StaggerReveal>

            {/* Social Links */}
            <FadeIn
              direction="up"
              distance={MOTION_PRESETS.distance.subtle}
              delay={0.14}
              className="flex flex-col gap-3 border-t border-subtle pt-6"
            >
              <span className="text-eyebrow text-forest">
                {content.socialLabel}
              </span>
              <div
                className="flex flex-wrap items-center gap-3"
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
                        aria-label={`Connect on ${social.label}`}
                        className="inline-flex min-h-touch items-center gap-2 rounded-full border border-subtle bg-muted px-4 text-supporting font-medium text-forest transition-colors duration-200 hover:border-forest hover:bg-forest hover:text-cream focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
                      >
                        <SocialIcon
                          id={social.id}
                          className="h-4 w-4 shrink-0"
                        />
                        <span>{social.label}</span>
                      </a>
                    );
                  }

                  return (
                    <span
                      key={social.id}
                      aria-disabled="true"
                      title={`${social.label} link will be enabled once verified`}
                      className="inline-flex min-h-touch items-center gap-2 rounded-full border border-subtle bg-muted/60 px-4 text-supporting font-medium text-text-secondary"
                    >
                      <SocialIcon id={social.id} className="h-4 w-4 shrink-0" />
                      <span>{social.label}</span>
                    </span>
                  );
                })}
              </div>
            </FadeIn>
          </div>

          {/* Right Column: Forest Green Enquiry Form Card */}
          <FadeIn
            direction="up"
            delay={0.14}
            className="flex flex-col gap-6 rounded-card bg-forest p-6 sm:p-8 lg:col-span-7 lg:p-10"
          >
            <div className="flex flex-col gap-1.5">
              <h3 className="text-card-title font-display font-semibold text-cream">
                {content.formTitle}
              </h3>
              <p className="text-body text-text-inverse-muted">
                {content.formSubtitle}
              </p>
            </div>

            <EnquiryForm
              whatsappNumber={contact.whatsappNumber}
              businessCategoryOptions={content.businessCategoryOptions}
              submitLabel={content.submitLabel}
              manualSendNote={content.manualSendNote}
              whatsappUnavailableNote={content.whatsappUnavailableNote}
            />
          </FadeIn>
        </div>
      </Container>
    </Section>
  );
}
