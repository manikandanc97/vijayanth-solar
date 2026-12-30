import { Mail, MapPin, Phone } from "lucide-react";
import { FadeIn } from "@/components/animations/fade-in";
import { StaggerReveal } from "@/components/animations/stagger-reveal";
import { SignatureArrowIcon } from "@/components/icons/signature-arrow-icon";
import { WhatsAppIcon } from "@/components/icons/whatsapp-icon";
import { Container } from "@/components/layout/container";
import { Section } from "@/components/layout/section";
import { SectionHeading } from "@/components/layout/section-heading";
import { EnquiryForm } from "@/components/sections/home/enquiry-form";
import { Button } from "@/components/ui/button";
import { MOTION_PRESETS } from "@/lib/animations/presets";
import { buildWhatsAppDirectLink } from "@/lib/utils/whatsapp";
import type { ContactSectionContent } from "@/types/content";

export interface ContactSectionProps {
  content: ContactSectionContent;
}

/**
 * Section 08 — Contact & WhatsApp Enquiry ("Let's Connect").
 * Server Component reproducing the approved Google Stitch split layout
 * (Home — Desktop `node_3455428337903841302`, Home — Mobile `node_11470006088512614007`).
 */
export function ContactSection({ content }: ContactSectionProps) {
  const { contact } = content;
  const directWhatsApp = buildWhatsAppDirectLink(contact.whatsappNumber);

  const phoneHref = contact.phone
    ? `tel:${contact.phone.replace(/[^\d+]/g, "")}`
    : null;
  const emailHref = contact.email ? `mailto:${contact.email}` : null;

  return (
    <Section
      id={content.id}
      surface="muted"
      spacing="default"
      aria-labelledby="contact-heading"
      className="rounded-none"
    >
      <Container>
        <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Column: Heading, Contact Info, Direct WhatsApp CTA & Solar Graphic */}
          <div className="flex flex-col gap-8 lg:col-span-6">
            <SectionHeading
              as="h2"
              id="contact-heading"
              eyebrow={content.eyebrow}
              title={content.heading}
              accent={content.headingAccent}
              description={content.description}
              layout="left"
              surface="light"
            />

            {/* Contact Information Rows */}
            <StaggerReveal
              stagger={MOTION_PRESETS.stagger.column}
              distance={MOTION_PRESETS.distance.subtle}
              className="flex flex-col divide-y divide-subtle border-y border-subtle"
            >
              <div className="flex items-center gap-4 py-4">
                <span
                  aria-hidden="true"
                  className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-subtle bg-cream text-forest"
                >
                  <Phone className="h-4.5 w-4.5" strokeWidth={1.8} />
                </span>
                <div className="flex min-w-0 flex-col gap-1">
                  <span className="text-eyebrow text-forest">Call Us</span>
                  {phoneHref && contact.phone ? (
                    <a
                      href={phoneHref}
                      className="text-body font-medium text-dark hover:text-forest hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
                    >
                      {contact.phone}
                    </a>
                  ) : (
                    <span className="text-body text-text-secondary">
                      Phone number to be updated
                    </span>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-4 py-4">
                <span
                  aria-hidden="true"
                  className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-subtle bg-cream text-forest"
                >
                  <Mail className="h-4.5 w-4.5" strokeWidth={1.8} />
                </span>
                <div className="flex min-w-0 flex-col gap-1">
                  <span className="text-eyebrow text-forest">Email Us</span>
                  {emailHref && contact.email ? (
                    <a
                      href={emailHref}
                      className="text-body font-medium break-all text-dark hover:text-forest hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
                    >
                      {contact.email}
                    </a>
                  ) : (
                    <span className="text-body text-text-secondary">
                      Email to be updated
                    </span>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-4 py-4">
                <span
                  aria-hidden="true"
                  className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-subtle bg-cream text-forest"
                >
                  <MapPin className="h-4.5 w-4.5" strokeWidth={1.8} />
                </span>
                <div className="flex min-w-0 flex-col gap-1">
                  <span className="text-eyebrow text-forest">Visit Us</span>
                  <span className="text-body text-text-secondary">
                    {contact.address ?? "Office address to be updated"}
                  </span>
                </div>
              </div>
            </StaggerReveal>

            {/* Direct WhatsApp CTA & Subtle Solar Graphic */}
            <FadeIn
              direction="up"
              delay={0.14}
              className="flex flex-col gap-4 pt-2 sm:flex-row sm:items-center sm:justify-between sm:gap-6"
            >
              <div className="flex flex-col gap-2">
                {directWhatsApp.isConfigured && directWhatsApp.href ? (
                  <Button
                    asChild
                    variant="outline"
                    className="group w-full sm:w-auto"
                  >
                    <a
                      href={directWhatsApp.href}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <WhatsAppIcon className="h-5 w-5" />
                      <span>{content.directWhatsappLabel}</span>
                      <SignatureArrowIcon className="h-4.5 w-4.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transition-none" />
                    </a>
                  </Button>
                ) : (
                  <Button
                    variant="outline"
                    disabled
                    aria-describedby="whatsapp-unavailable-note"
                    leadingIcon={<WhatsAppIcon className="h-5 w-5" />}
                    trailingIcon={
                      <SignatureArrowIcon className="h-4.5 w-4.5" />
                    }
                    className="w-full disabled:border-forest/50 disabled:text-forest disabled:opacity-100 sm:w-auto"
                  >
                    {content.directWhatsappLabel}
                  </Button>
                )}
                {!directWhatsApp.isConfigured ? (
                  <p
                    id="whatsapp-unavailable-note"
                    className="max-w-sm text-supporting text-text-secondary"
                  >
                    {content.whatsappUnavailableNote}
                  </p>
                ) : null}
              </div>

              {/* Subtle Decorative Solar-Inspired Graphic */}
              <svg
                viewBox="0 0 120 120"
                fill="none"
                aria-hidden="true"
                className="hidden h-24 w-24 shrink-0 sm:block"
              >
                <circle
                  cx="60"
                  cy="60"
                  r="54"
                  className="stroke-forest/20"
                  strokeWidth={1}
                />
                <g className="animate-orbit-viewbox">
                  <circle
                    cx="60"
                    cy="60"
                    r="36"
                    className="stroke-forest/30"
                    strokeWidth={1}
                    strokeDasharray="4 4"
                  />
                  <circle cx="96" cy="60" r="3.5" className="fill-forest/45" />
                </g>
                <circle cx="60" cy="60" r="14" className="fill-coral" />
              </svg>
            </FadeIn>
          </div>

          {/* Right Column: Forest Green Enquiry Form Card */}
          <FadeIn
            direction="up"
            delay={0.18}
            className="flex flex-col gap-6 rounded-card bg-forest p-6 lg:col-span-6 lg:p-8"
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
