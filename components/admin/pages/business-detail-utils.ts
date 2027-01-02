import { GitBranch, Layers, ListChecks, Network, Wind } from "lucide-react";
import type {
  BusinessFeatureGroup,
  FixedBusinessSlug,
} from "@/lib/validations/businesses";
import type { BusinessRow } from "@/services/admin-businesses.service";

export interface BusinessDraft {
  title: string;
  short_title: string;
  category_label: string;
  summary: string;
  description: string;
  cta_label: string;
  cta_href: string;
  image_id: string | null;
  is_visible: boolean;
  status: BusinessRow["status"];
  is_placeholder: boolean;
}

export interface FeatureTabConfig {
  id: string;
  group: BusinessFeatureGroup;
  label: string;
  subtitle: string;
  description: string;
  icon: typeof Layers;
  showTag?: boolean;
  showLabel?: boolean;
  showSubtitle?: boolean;
  showHighlights?: boolean;
  showImage?: boolean;
  showIcon?: boolean;
}

export const FEATURE_TABS_BY_SLUG: Record<
  FixedBusinessSlug,
  FeatureTabConfig[]
> = {
  "solar-plant": [
    {
      id: "feature:solution",
      group: "solution",
      label: "Solutions & Infrastructure",
      subtitle: "Utility, commercial & industrial",
      description:
        "Manage Solar Plant infrastructure solution cards and key highlights.",
      icon: Layers,
      showTag: true,
      showHighlights: true,
      showImage: true,
    },
    {
      id: "feature:process_step",
      group: "process_step",
      label: "Development Process",
      subtitle: "Ordered execution stages",
      description: "Manage the ordered solar plant development steps.",
      icon: GitBranch,
      showIcon: true,
    },
    {
      id: "feature:benefit",
      group: "benefit",
      label: "Benefits",
      subtitle: "Key solar advantages",
      description: "Manage the Solar Plant benefits cards.",
      icon: ListChecks,
    },
  ],
  "wind-mill": [
    {
      id: "feature:diagram_stage",
      group: "diagram_stage",
      label: "Turbine Diagram Labels",
      subtitle: "4-stage wind conversion flow",
      description:
        "Manage labels and descriptions for the wind turbine diagram stages.",
      icon: Wind,
    },
    {
      id: "feature:infrastructure",
      group: "infrastructure",
      label: "Infrastructure Pillars",
      subtitle: "Resource, turbine & grid",
      description: "Manage Wind Mill infrastructure pillar cards and imagery.",
      icon: Layers,
      showLabel: true,
      showImage: true,
    },
    {
      id: "feature:benefit",
      group: "benefit",
      label: "Advantages & Benefits",
      subtitle: "Wind energy mix strengths",
      description: "Manage the Wind Mill advantages cards.",
      icon: ListChecks,
    },
  ],
  "power-sales": [
    {
      id: "feature:flow_node",
      group: "flow_node",
      label: "Power Distribution Flow",
      subtitle: "Generation, grid & consumers",
      description:
        "Manage labels for the conceptual renewable power distribution flow diagram.",
      icon: Network,
      showSubtitle: true,
    },
    {
      id: "feature:sector",
      group: "sector",
      label: "Industries & Sectors",
      subtitle: "Who we serve cards",
      description:
        "Manage commercial, industrial, and institutional sector cards.",
      icon: Layers,
      showLabel: true,
      showImage: true,
    },
    {
      id: "feature:benefit",
      group: "benefit",
      label: "Benefits",
      subtitle: "Strategic clean power value",
      description: "Manage the Power Sales benefits cards.",
      icon: ListChecks,
    },
    {
      id: "feature:process_step",
      group: "process_step",
      label: "Enquiry Process",
      subtitle: "4-step onboarding flow",
      description: "Manage the business enquiry process steps.",
      icon: GitBranch,
      showIcon: true,
    },
  ],
};

export function buildBusinessDraft(biz: BusinessRow): BusinessDraft {
  return {
    title: biz.title,
    short_title: biz.short_title,
    category_label: biz.category_label,
    summary: biz.summary,
    description: biz.description,
    cta_label: biz.cta_label ?? "",
    cta_href: biz.cta_href ?? "",
    image_id: biz.image_id,
    is_visible: biz.is_visible,
    status: biz.status,
    is_placeholder: biz.is_placeholder,
  };
}
