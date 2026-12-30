import type { EnquiryFormValues } from "@/lib/validations/enquiry";

export interface WhatsAppLinkResult {
  href: string | null;
  message: string;
  isConfigured: boolean;
}

function normalizeWhatsAppPhone(rawPhone: string | null | undefined): string {
  return (rawPhone ?? "").replace(/\D/g, "");
}

/**
 * Builds a direct WhatsApp chat link when a verified company number is configured.
 * Never invents a fallback phone number.
 */
export function buildWhatsAppDirectLink(
  rawPhone: string | null | undefined,
  defaultMessage = "Hello Vidhyan Cosmic Powers, I would like to enquire about your renewable energy solutions.",
): WhatsAppLinkResult {
  const normalizedPhone = normalizeWhatsAppPhone(rawPhone);

  if (normalizedPhone.length < 10) {
    return {
      href: null,
      message: defaultMessage,
      isConfigured: false,
    };
  }

  const params = new URLSearchParams({ text: defaultMessage });
  return {
    href: `https://wa.me/${normalizedPhone}?${params.toString()}`,
    message: defaultMessage,
    isConfigured: true,
  };
}

/**
 * Builds a readable, URL-encoded WhatsApp enquiry link.
 * Never invents a fallback phone number when the verified company number is absent.
 */
export function buildWhatsAppEnquiryLink(
  rawPhone: string | null | undefined,
  enquiry: EnquiryFormValues,
): WhatsAppLinkResult {
  const messageLines = [
    "Hello Vidhyan Cosmic Powers,",
    "",
    `Name: ${enquiry.fullName.trim()}`,
    `Email: ${enquiry.email.trim()}`,
    `Phone: ${enquiry.phone.trim()}`,
  ];

  const category = enquiry.businessCategory?.trim();
  if (category) {
    messageLines.push(`Business Category: ${category}`);
  }

  const messageBody = enquiry.message?.trim();
  if (messageBody) {
    messageLines.push("", "Message:", messageBody);
  }

  const message = messageLines.join("\n");
  const normalizedPhone = normalizeWhatsAppPhone(rawPhone);

  if (normalizedPhone.length < 10) {
    return {
      href: null,
      message,
      isConfigured: false,
    };
  }

  const params = new URLSearchParams({ text: message });
  return {
    href: `https://wa.me/${normalizedPhone}?${params.toString()}`,
    message,
    isConfigured: true,
  };
}
