import {
  Building2,
  FileText,
  FolderKanban,
  Gauge,
  HelpCircle,
  PhoneCall,
  ShieldCheck,
  Sparkles,
  Star,
} from "lucide-react";

export interface HomepageEditorNavItem {
  id: string;
  label: string;
  subtitle: string;
  icon: typeof Sparkles;
  isPageSeo?: boolean;
}

export const HOMEPAGE_SECTION_META: Record<
  string,
  { label: string; subtitle: string; icon: typeof Sparkles }
> = {
  hero: {
    label: "Hero",
    subtitle: "Banner heading, CTAs & image",
    icon: Sparkles,
  },
  about_preview: {
    label: "About Company",
    subtitle: "Story preview, images & highlights",
    icon: Building2,
  },
  businesses_intro: {
    label: "Our Businesses",
    subtitle: "Section intro & linked businesses",
    icon: FolderKanban,
  },
  featured_projects: {
    label: "Featured Projects",
    subtitle: "Intro, backdrop & project links",
    icon: FolderKanban,
  },
  energy_footprint: {
    label: "Capacity Overview",
    subtitle: "Labels & derived project totals",
    icon: Gauge,
  },
  why_choose_us: {
    label: "Why Choose Us",
    subtitle: "Purpose panel & advantage cards",
    icon: ShieldCheck,
  },
  contact_section: {
    label: "Contact & Enquiry",
    subtitle: "WhatsApp labels & form copy",
    icon: PhoneCall,
  },
  google_reviews: {
    label: "Google Reviews",
    subtitle: "Summary copy & linked reviews",
    icon: Star,
  },
  blogs_insights: {
    label: "Blogs & Insights",
    subtitle: "Card labels & linked articles",
    icon: FileText,
  },
  faq_header: {
    label: "FAQs",
    subtitle: "Section heading & linked FAQs",
    icon: HelpCircle,
  },
};
