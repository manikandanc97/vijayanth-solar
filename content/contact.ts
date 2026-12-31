import type { ContactPageContent } from "@/types/content";

/**
 * PHASE 1 STATIC CONTENT FOR /contact
 * Provisional copy only — do not invent verified addresses, coordinates,
 * response-time guarantees, or certifications. Replace placeholders once confirmed.
 */
export const contactPageContent: Omit<ContactPageContent, "overview"> & {
  overview: Omit<ContactPageContent["overview"], "contact" | "socialLinks">;
} = {
  hero: {
    eyebrow: "Contact Us",
    heading: "Let’s",
    headingAccent: "Connect.",
    description:
      "Reach out to discuss Solar Plant, Wind Mill, and Power Sales requirements with Vidhyan Cosmic Powers.",
    breadcrumbs: [{ label: "Home", href: "/" }, { label: "Contact" }],
    image: {
      src: "/images/hero-solar-wind-plant.jpg",
      alt: "Utility-scale solar panels and wind turbines in open renewable energy landscape",
      isIllustrative: true,
    },
  },
  overview: {
    id: "contact-overview",
    eyebrow: "Contact Details",
    heading: "Start the",
    headingAccent: "Conversation.",
    description:
      "Connect with our team for business enquiries across solar plant installations, wind mill assets, and clean power sales.",
    workingHoursLabel: "Working Hours",
    workingHoursValue: "Business hours to be updated",
    socialLabel: "Connect on Social",
    formTitle: "Send an Enquiry",
    formSubtitle:
      "Share your requirements and the business area you would like to discuss.",
    submitLabel: "Submit Enquiry",
    manualSendNote:
      "This enquiry form is prepared to connect with WhatsApp or our admin workflow once verified contact details are enabled.",
    whatsappUnavailableNote:
      "WhatsApp enquiries will be enabled once a verified company number is configured.",
    businessCategoryOptions: [
      { value: "Solar Plant", label: "Solar Plant" },
      { value: "Wind Mill", label: "Wind Mill" },
      { value: "Power Sales", label: "Power Sales" },
      { value: "General Enquiry", label: "General Enquiry" },
    ],
  },
  enquiryFocus: {
    id: "enquiry-focus",
    eyebrow: "Enquiry Categories",
    heading: "How We Can",
    headingAccent: "Help.",
    description:
      "Select the area closest to your energy requirement when reaching out to our team.",
    items: [
      {
        id: "focus-solar-plant",
        title: "Solar Plant",
        description:
          "Enquiries related to commercial, industrial, and utility-scale photovoltaic solar power infrastructure.",
        href: "/businesses/solar-plant",
        icon: "solar",
      },
      {
        id: "focus-wind-mill",
        title: "Wind Mill",
        description:
          "Discussions covering wind power generation assets, infrastructure, and renewable energy partnerships.",
        href: "/businesses/wind-mill",
        icon: "wind",
      },
      {
        id: "focus-power-sales",
        title: "Power Sales",
        description:
          "Business and institutional enquiries for clean power supply and grid-connected electricity sales.",
        href: "/businesses/power-sales",
        icon: "power",
      },
    ],
  },
  location: {
    id: "office-location",
    eyebrow: "Office Location",
    heading: "Visit Our",
    headingAccent: "Office.",
    description:
      "Our map is currently centered on Chennai, Tamil Nadu. The exact street address will be updated once confirmed.",
    addressLabel: "Office Address",
    addressPlaceholder:
      "Chennai, Tamil Nadu, India (exact address to be updated).",
    hoursLabel: "Office Hours",
    hoursPlaceholder: "Business hours to be updated.",
    mapTitle: "Vidhyan Cosmic Powers — Chennai",
    mapDescription: "Google Maps view centered on Chennai, Tamil Nadu, India.",
    mapStatusLabel: "Chennai, Tamil Nadu",
    directionsLabel: "Open in Google Maps",
    directionsHref:
      "https://www.google.com/maps/search/?api=1&query=Chennai,+Tamil+Nadu,+India",
  },
  faq: {
    id: "contact-faq",
    eyebrow: "Common Questions",
    heading: "Contact",
    headingAccent: "FAQs.",
    description:
      "Quick answers about sending enquiries and connecting with our renewable energy team.",
    items: [
      {
        id: "contact-faq-1",
        number: "01",
        question: "What types of enquiries can I send?",
        answer:
          "You can submit enquiries related to Solar Plant installations, Wind Mill projects, Power Sales, or general corporate discussions with Vidhyan Cosmic Powers.",
      },
      {
        id: "contact-faq-2",
        number: "02",
        question: "Can I contact you for project discussions?",
        answer:
          "Yes. Use the enquiry form to outline your project scope, preferred business category, and contact details so our team has the context needed to review your message.",
      },
      {
        id: "contact-faq-3",
        number: "03",
        question: "Do you support business and institutional enquiries?",
        answer:
          "Yes. Commercial, industrial, and institutional organizations may reach out regarding clean energy generation and power supply requirements.",
      },
      {
        id: "contact-faq-4",
        number: "04",
        question: "How will responses be handled?",
        answer:
          "Once the verified contact workflow is live, submitted enquiries will be routed directly through our official WhatsApp or email channels for follow-up by the team.",
      },
      {
        id: "contact-faq-5",
        number: "05",
        question: "Can I enquire through WhatsApp?",
        answer:
          "Direct WhatsApp enquiry support is built into this page and will be activated as soon as the official company WhatsApp number is verified and configured.",
      },
    ],
  },
};
