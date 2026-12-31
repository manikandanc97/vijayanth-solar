"use client";

import {
  Briefcase,
  FolderKanban,
  GitBranch,
  Globe,
  HelpCircle,
  Layers,
  ListChecks,
  Network,
  Sparkles,
  Wind,
} from "lucide-react";
import { useMemo, useState } from "react";
import { FormSection, StatusBadge, useAdminToast } from "@/components/admin";
import { StringListEditor } from "@/components/admin/pages/about-section-editors";
import { BusinessFeatureGroupEditor } from "@/components/admin/pages/business-feature-editor";
import {
  SectionedEditorShell,
  type EditorNavItem,
} from "@/components/admin/pages/editor-shell";
import {
  asRecord,
  asString,
  CommonHeadingFields,
  CtaFieldsSection,
  EditorFormField,
  getFirstError,
  PageHeroEditor,
  PageSeoEditor,
  RelatedFaqsCard,
  RelatedProjectsCard,
  SingleImageSection,
  StatusAndVisibilityControls,
  type FieldErrors,
  type PageHeroBreadcrumb,
  type PageHeroDraft,
  type PageSeoDraft,
  type SectionDraft,
} from "@/components/admin/pages/section-editors";
import { MediaAssetPicker } from "@/components/admin/settings/media-asset-picker";
import type {
  BusinessFeatureGroup,
  FixedBusinessSlug,
} from "@/lib/validations/businesses";
import type {
  BusinessEditorData,
  BusinessFeatureRow,
  BusinessRow,
} from "@/services/admin-businesses.service";
import type { PageRow, PageSectionRow } from "@/services/admin-pages.service";

interface BusinessDraft {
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

interface FeatureTabConfig {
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

const FEATURE_TABS_BY_SLUG: Record<FixedBusinessSlug, FeatureTabConfig[]> = {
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

function parseBreadcrumbs(value: unknown): PageHeroBreadcrumb[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((item): item is Record<string, unknown> =>
      Boolean(item && typeof item === "object" && !Array.isArray(item)),
    )
    .map((item) => {
      const label = typeof item.label === "string" ? item.label : "";
      const href = typeof item.href === "string" ? item.href : undefined;
      return href ? { label, href } : { label };
    });
}

function buildBusinessDraft(biz: BusinessRow): BusinessDraft {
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

function buildSectionDraft(section: PageSectionRow): SectionDraft {
  return {
    eyebrow: section.eyebrow ?? "",
    heading: section.heading ?? "",
    heading_accent: section.heading_accent ?? "",
    description: section.description ?? "",
    cta_label: section.cta_label ?? "",
    cta_href: section.cta_href ?? "",
    secondary_cta_label: section.secondary_cta_label ?? "",
    secondary_cta_href: section.secondary_cta_href ?? "",
    image_id: section.image_id,
    is_visible: section.is_visible,
    status: section.status,
    is_placeholder: section.is_placeholder,
    content: structuredClone(asRecord(section.content)),
  };
}

function buildHeroDraft(page: PageRow): PageHeroDraft {
  return {
    hero_eyebrow: page.hero_eyebrow ?? "",
    hero_heading: page.hero_heading ?? "",
    hero_heading_accent: page.hero_heading_accent ?? "",
    hero_description: page.hero_description ?? "",
    hero_image_id: page.hero_image_id,
    breadcrumbs: structuredClone(parseBreadcrumbs(page.breadcrumbs)),
  };
}

function buildSeoDraft(page: PageRow): PageSeoDraft {
  return {
    title: page.title,
    seo_title: page.seo_title ?? "",
    seo_description: page.seo_description ?? "",
    canonical_path: page.canonical_path ?? "",
    og_image_id: page.og_image_id,
    no_index: page.no_index,
    status: page.status,
    is_placeholder: page.is_placeholder,
  };
}

function emptyToNull(value: string): string | null {
  const trimmed = value.trim();
  return trimmed === "" ? null : trimmed;
}

export function AdminBusinessDetailView({
  initialData,
}: {
  initialData: BusinessEditorData;
}) {
  const { toast } = useAdminToast();
  const slug = initialData.business.slug as FixedBusinessSlug;
  const featureTabs = useMemo(() => FEATURE_TABS_BY_SLUG[slug] ?? [], [slug]);

  const [business, setBusiness] = useState<BusinessRow>(initialData.business);
  const [page, setPage] = useState<PageRow>(initialData.page);
  const [sections, setSections] = useState<PageSectionRow[]>(
    initialData.sections,
  );
  const [features, setFeatures] = useState<BusinessFeatureRow[]>(
    initialData.features,
  );

  const [activeKey, setActiveKey] = useState<string>("business");
  const [businessDraft, setBusinessDraft] = useState<BusinessDraft>(() =>
    buildBusinessDraft(initialData.business),
  );
  const [heroDraft, setHeroDraft] = useState<PageHeroDraft>(() =>
    buildHeroDraft(initialData.page),
  );
  const [seoDraft, setSeoDraft] = useState<PageSeoDraft>(() =>
    buildSeoDraft(initialData.page),
  );
  const [sectionDrafts, setSectionDrafts] = useState<
    Record<string, SectionDraft>
  >(() =>
    Object.fromEntries(
      initialData.sections.map((s) => [s.section_key, buildSectionDraft(s)]),
    ),
  );

  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [pendingSwitchKey, setPendingSwitchKey] = useState<string | null>(null);

  const isFeatureTab = activeKey.startsWith("feature:");
  const activeFeatureConfig =
    featureTabs.find((t) => t.id === activeKey) ?? null;

  const isDirtyForKey = (key: string): boolean => {
    if (key.startsWith("feature:")) return false;
    if (key === "business") {
      return (
        JSON.stringify(businessDraft) !==
        JSON.stringify(buildBusinessDraft(business))
      );
    }
    if (key === "hero") {
      return JSON.stringify(heroDraft) !== JSON.stringify(buildHeroDraft(page));
    }
    if (key === "seo") {
      return JSON.stringify(seoDraft) !== JSON.stringify(buildSeoDraft(page));
    }
    if (key.startsWith("section:")) {
      const sKey = key.slice("section:".length);
      const base = sections.find((s) => s.section_key === sKey);
      const draft = sectionDrafts[sKey];
      if (!base || !draft) return false;
      return JSON.stringify(draft) !== JSON.stringify(buildSectionDraft(base));
    }
    return false;
  };

  const navItems: EditorNavItem[] = useMemo(() => {
    const items: EditorNavItem[] = [
      {
        id: "business",
        label: "Business Card & Summary",
        subtitle: "Shared homepage & listing metadata",
        icon: Briefcase,
        isVisible: business.is_visible,
        isDirty:
          JSON.stringify(businessDraft) !==
          JSON.stringify(buildBusinessDraft(business)),
      },
      {
        id: "hero",
        label: "Hero & Breadcrumbs",
        subtitle: "Detail page banner & trail",
        icon: Sparkles,
        isVisible: true,
        isDirty:
          JSON.stringify(heroDraft) !== JSON.stringify(buildHeroDraft(page)),
      },
      ...sections.map((section) => {
        const labelMap: Record<
          string,
          { label: string; subtitle: string; icon: typeof Sparkles }
        > = {
          overview: {
            label: "Overview",
            subtitle: "Editorial intro & image",
            icon: Briefcase,
          },
          projects_intro: {
            label: "Related Projects Intro",
            subtitle: "Heading & linked projects",
            icon: FolderKanban,
          },
          energy_flow_intro: {
            label: "Energy Flow Intro",
            subtitle: "Diagram heading & disclaimer",
            icon: Network,
          },
          faq_header: {
            label: "FAQ Introduction",
            subtitle: "Heading & scoped FAQs",
            icon: HelpCircle,
          },
        };
        const meta = labelMap[section.section_key] ?? {
          label: section.section_key.replace(/[_-]/g, " "),
          subtitle: "Page section",
          icon: Layers,
        };
        const draft = sectionDrafts[section.section_key];
        return {
          id: `section:${section.section_key}`,
          label: meta.label,
          subtitle: meta.subtitle,
          icon: meta.icon,
          isVisible: section.is_visible,
          isDirty: draft
            ? JSON.stringify(draft) !==
              JSON.stringify(buildSectionDraft(section))
            : false,
        };
      }),
      ...featureTabs.map((tab) => ({
        id: tab.id,
        label: tab.label,
        subtitle: tab.subtitle,
        icon: tab.icon,
        isVisible: true,
        isDirty: false,
      })),
      {
        id: "seo",
        label: "Page SEO",
        subtitle: "Title, meta, canonical & OG",
        icon: Globe,
        isVisible: true,
        isDirty:
          JSON.stringify(seoDraft) !== JSON.stringify(buildSeoDraft(page)),
      },
    ];
    return items;
  }, [
    business,
    businessDraft,
    heroDraft,
    page,
    sections,
    sectionDrafts,
    featureTabs,
    seoDraft,
  ]);

  const activeSectionKey = activeKey.startsWith("section:")
    ? activeKey.slice("section:".length)
    : null;
  const activeSection = activeSectionKey
    ? (sections.find((s) => s.section_key === activeSectionKey) ?? null)
    : null;
  const activeDraft = activeSectionKey
    ? (sectionDrafts[activeSectionKey] ?? null)
    : null;
  const activeMeta = navItems.find((n) => n.id === activeKey) ?? navItems[0]!;
  const activeDirty = isDirtyForKey(activeKey);

  const requestSwitch = (nextKey: string) => {
    if (nextKey === activeKey) return;
    if (activeDirty) {
      setPendingSwitchKey(nextKey);
      return;
    }
    setSaveError(null);
    setFieldErrors({});
    setActiveKey(nextKey);
  };

  const handleDiscard = () => {
    if (activeKey === "business")
      setBusinessDraft(buildBusinessDraft(business));
    else if (activeKey === "hero") setHeroDraft(buildHeroDraft(page));
    else if (activeKey === "seo") setSeoDraft(buildSeoDraft(page));
    else if (activeSection) {
      setSectionDrafts((prev) => ({
        ...prev,
        [activeSection.section_key]: buildSectionDraft(activeSection),
      }));
    }
    setSaveError(null);
    setFieldErrors({});
    toast({
      variant: "info",
      title: "Changes discarded",
      description: "Reverted to the last saved values.",
    });
  };

  const updateActiveSection = (patch: Partial<SectionDraft>) => {
    if (!activeSectionKey) return;
    setSectionDrafts((prev) => {
      const current = prev[activeSectionKey];
      if (!current) return prev;
      return { ...prev, [activeSectionKey]: { ...current, ...patch } };
    });
    if (saveError) setSaveError(null);
  };

  const handleSave = async () => {
    if (isFeatureTab) return;
    setIsSaving(true);
    setSaveError(null);
    setFieldErrors({});

    try {
      if (activeKey === "business") {
        const res = await fetch(`/api/admin/businesses/${slug}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          cache: "no-store",
          body: JSON.stringify({
            title: businessDraft.title,
            short_title: businessDraft.short_title,
            category_label: businessDraft.category_label,
            summary: businessDraft.summary,
            description: businessDraft.description,
            cta_label: emptyToNull(businessDraft.cta_label),
            cta_href: emptyToNull(businessDraft.cta_href),
            image_id: businessDraft.image_id,
            is_visible: businessDraft.is_visible,
            status: businessDraft.status,
            is_placeholder: businessDraft.is_placeholder,
          }),
        });
        const payload = (await res.json()) as {
          ok: boolean;
          data?: BusinessRow;
          error?: { message?: string; fieldErrors?: FieldErrors };
        };
        if (!res.ok || !payload.ok || !payload.data) {
          setFieldErrors(payload.error?.fieldErrors ?? {});
          setSaveError(payload.error?.message ?? "Failed to save business.");
          toast({
            variant: "error",
            title: "Save failed",
            description: payload.error?.message ?? "Check highlighted fields.",
          });
          return;
        }
        setBusiness(payload.data);
        setBusinessDraft(buildBusinessDraft(payload.data));
        toast({
          variant: "success",
          title: "Business updated",
          description: `${payload.data.title} saved to Supabase.`,
        });
        return;
      }

      if (activeKey === "hero" || activeKey === "seo") {
        const body =
          activeKey === "hero"
            ? {
                hero_eyebrow: emptyToNull(heroDraft.hero_eyebrow),
                hero_heading: emptyToNull(heroDraft.hero_heading),
                hero_heading_accent: emptyToNull(heroDraft.hero_heading_accent),
                hero_description: emptyToNull(heroDraft.hero_description),
                hero_image_id: heroDraft.hero_image_id,
                breadcrumbs: heroDraft.breadcrumbs.map((b) =>
                  b.href && b.href.trim() !== ""
                    ? { label: b.label, href: b.href.trim() }
                    : { label: b.label },
                ),
              }
            : {
                title: seoDraft.title,
                seo_title: emptyToNull(seoDraft.seo_title),
                seo_description: emptyToNull(seoDraft.seo_description),
                canonical_path: emptyToNull(seoDraft.canonical_path),
                og_image_id: seoDraft.og_image_id,
                no_index: seoDraft.no_index,
                status: seoDraft.status,
                is_placeholder: seoDraft.is_placeholder,
              };

        const res = await fetch(`/api/admin/pages/${page.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          cache: "no-store",
          body: JSON.stringify(body),
        });
        const payload = (await res.json()) as {
          ok: boolean;
          data?: PageRow;
          error?: { message?: string; fieldErrors?: FieldErrors };
        };
        if (!res.ok || !payload.ok || !payload.data) {
          setFieldErrors(payload.error?.fieldErrors ?? {});
          setSaveError(payload.error?.message ?? "Failed to save changes.");
          toast({
            variant: "error",
            title: "Save failed",
            description: payload.error?.message ?? "Check highlighted fields.",
          });
          return;
        }
        setPage(payload.data);
        setHeroDraft(buildHeroDraft(payload.data));
        setSeoDraft(buildSeoDraft(payload.data));
        toast({
          variant: "success",
          title: activeKey === "hero" ? "Hero saved" : "Page SEO saved",
          description: `${business.title} page updated.`,
        });
        return;
      }

      if (!activeSection || !activeDraft) return;
      const res = await fetch(
        `/api/admin/pages/${page.id}/sections/${activeSection.id}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          cache: "no-store",
          body: JSON.stringify({
            eyebrow: emptyToNull(activeDraft.eyebrow),
            heading: emptyToNull(activeDraft.heading),
            heading_accent: emptyToNull(activeDraft.heading_accent),
            description: emptyToNull(activeDraft.description),
            cta_label: emptyToNull(activeDraft.cta_label),
            cta_href: emptyToNull(activeDraft.cta_href),
            secondary_cta_label: emptyToNull(activeDraft.secondary_cta_label),
            secondary_cta_href: emptyToNull(activeDraft.secondary_cta_href),
            image_id: activeDraft.image_id,
            is_visible: activeDraft.is_visible,
            status: activeDraft.status,
            is_placeholder: activeDraft.is_placeholder,
            content: activeDraft.content,
          }),
        },
      );
      const payload = (await res.json()) as {
        ok: boolean;
        data?: PageSectionRow;
        error?: { message?: string; fieldErrors?: FieldErrors };
      };
      if (!res.ok || !payload.ok || !payload.data) {
        setFieldErrors(payload.error?.fieldErrors ?? {});
        setSaveError(payload.error?.message ?? "Failed to save section.");
        toast({
          variant: "error",
          title: "Save failed",
          description: payload.error?.message ?? "Check highlighted fields.",
        });
        return;
      }
      const saved = payload.data;
      setSections((prev) => prev.map((s) => (s.id === saved.id ? saved : s)));
      setSectionDrafts((prev) => ({
        ...prev,
        [saved.section_key]: buildSectionDraft(saved),
      }));
      toast({
        variant: "success",
        title: "Section saved",
        description: `${activeMeta.label} updated.`,
      });
    } catch {
      setSaveError("Network error while saving changes.");
      toast({
        variant: "error",
        title: "Network error",
        description: "Unable to reach the server.",
      });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <SectionedEditorShell
      breadcrumbs={[
        { label: "Dashboard", href: "/admin" },
        { label: "Our Businesses", href: "/admin/businesses" },
        { label: business.title },
      ]}
      title={business.title}
      description={`Edit structured content, media, features, and SEO for /businesses/${slug}.`}
      headerActions={
        business.is_placeholder ? (
          <span className="rounded-full bg-warning-surface px-3 py-1 text-xs font-medium text-warning">
            Provisional / Draft
          </span>
        ) : (
          <StatusBadge status={business.status} />
        )
      }
      navAriaLabel={`${business.title} sections`}
      navItems={navItems}
      activeKey={activeKey}
      activeTitle={activeMeta.label}
      activeSubtitle={activeMeta.subtitle}
      activeStatus={
        activeKey === "business"
          ? business.status
          : activeSection
            ? activeSection.status
            : page.status
      }
      activeDirty={activeDirty}
      isSaving={isSaving}
      saveError={saveError}
      pendingSwitchKey={pendingSwitchKey}
      hideActionBar={isFeatureTab}
      onSelectKey={requestSwitch}
      onDiscard={handleDiscard}
      onSave={() => void handleSave()}
      onCancelSwitch={() => setPendingSwitchKey(null)}
      onConfirmSwitch={() => {
        if (!pendingSwitchKey) return;
        const target = pendingSwitchKey;
        handleDiscard();
        setPendingSwitchKey(null);
        setActiveKey(target);
      }}
    >
      {activeKey === "business" ? (
        <div className="space-y-5">
          <FormSection
            title="Business Card & Listing Metadata"
            description="Single source of truth for the business card shown on the homepage and businesses listing."
          >
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <EditorFormField
                id="biz-title"
                label="Business Title"
                value={businessDraft.title}
                maxLength={120}
                error={getFirstError(fieldErrors, "title")}
                onChange={(e) =>
                  setBusinessDraft({ ...businessDraft, title: e.target.value })
                }
              />
              <EditorFormField
                id="biz-short-title"
                label="Short Title"
                value={businessDraft.short_title}
                maxLength={40}
                error={getFirstError(fieldErrors, "short_title")}
                onChange={(e) =>
                  setBusinessDraft({
                    ...businessDraft,
                    short_title: e.target.value,
                  })
                }
              />
              <EditorFormField
                id="biz-category-label"
                label="Category Label"
                value={businessDraft.category_label}
                maxLength={80}
                onChange={(e) =>
                  setBusinessDraft({
                    ...businessDraft,
                    category_label: e.target.value,
                  })
                }
              />
              <EditorFormField
                id="biz-cta-label"
                label="Card CTA Label"
                value={businessDraft.cta_label}
                maxLength={100}
                onChange={(e) =>
                  setBusinessDraft({
                    ...businessDraft,
                    cta_label: e.target.value,
                  })
                }
              />
              <div className="md:col-span-2">
                <EditorFormField
                  id="biz-cta-href"
                  label="Card CTA Link"
                  value={businessDraft.cta_href}
                  maxLength={400}
                  error={getFirstError(fieldErrors, "cta_href")}
                  onChange={(e) =>
                    setBusinessDraft({
                      ...businessDraft,
                      cta_href: e.target.value,
                    })
                  }
                />
              </div>
              <div className="md:col-span-2">
                <EditorFormField
                  as="textarea"
                  id="biz-summary"
                  label="Summary Copy"
                  rows={2}
                  value={businessDraft.summary}
                  maxLength={600}
                  onChange={(e) =>
                    setBusinessDraft({
                      ...businessDraft,
                      summary: e.target.value,
                    })
                  }
                />
              </div>
              <div className="md:col-span-2">
                <EditorFormField
                  as="textarea"
                  id="biz-description"
                  label="Description"
                  rows={3}
                  value={businessDraft.description}
                  maxLength={1500}
                  onChange={(e) =>
                    setBusinessDraft({
                      ...businessDraft,
                      description: e.target.value,
                    })
                  }
                />
              </div>
            </div>

            <div className="mt-5">
              <MediaAssetPicker
                id="biz-image"
                label="Business Card Image"
                previewAspect="og"
                value={businessDraft.image_id}
                assets={initialData.mediaAssets}
                onChange={(id) =>
                  setBusinessDraft({ ...businessDraft, image_id: id })
                }
              />
            </div>
          </FormSection>

          <StatusAndVisibilityControls
            idPrefix="biz"
            isVisible={businessDraft.is_visible}
            status={businessDraft.status}
            isPlaceholder={businessDraft.is_placeholder}
            errors={fieldErrors}
            onChangeVisibility={(is_visible) =>
              setBusinessDraft({ ...businessDraft, is_visible })
            }
            onChangeStatus={(status) =>
              setBusinessDraft({ ...businessDraft, status })
            }
            onChangePlaceholder={(is_placeholder) =>
              setBusinessDraft({ ...businessDraft, is_placeholder })
            }
          />
        </div>
      ) : activeKey === "hero" ? (
        <PageHeroEditor
          idPrefix={slug}
          draft={heroDraft}
          mediaAssets={initialData.mediaAssets}
          errors={fieldErrors}
          onUpdate={(patch) => {
            setHeroDraft((prev) => ({ ...prev, ...patch }));
            if (saveError) setSaveError(null);
          }}
        />
      ) : activeKey === "seo" ? (
        <PageSeoEditor
          pageLabel={business.title}
          draft={seoDraft}
          mediaAssets={initialData.mediaAssets}
          errors={fieldErrors}
          onUpdate={(patch) => {
            setSeoDraft((prev) => ({ ...prev, ...patch }));
            if (saveError) setSaveError(null);
          }}
        />
      ) : activeFeatureConfig ? (
        <BusinessFeatureGroupEditor
          businessSlug={slug}
          group={activeFeatureConfig.group}
          title={activeFeatureConfig.label}
          description={activeFeatureConfig.description}
          features={features.filter(
            (f) => f.feature_group === activeFeatureConfig.group,
          )}
          mediaAssets={initialData.mediaAssets}
          showTag={activeFeatureConfig.showTag}
          showLabel={activeFeatureConfig.showLabel}
          showSubtitle={activeFeatureConfig.showSubtitle}
          showHighlights={activeFeatureConfig.showHighlights}
          showImage={activeFeatureConfig.showImage}
          showIcon={activeFeatureConfig.showIcon}
          onChange={(updatedGroupItems) => {
            setFeatures((prev) => [
              ...prev.filter(
                (f) => f.feature_group !== activeFeatureConfig.group,
              ),
              ...updatedGroupItems,
            ]);
          }}
        />
      ) : activeSection && activeDraft ? (
        <div className="space-y-5">
          <CommonHeadingFields
            idPrefix={`${slug}-${activeSection.section_key}`}
            draft={activeDraft}
            errors={fieldErrors}
            onUpdate={updateActiveSection}
          />

          {activeSection.section_key === "overview" ? (
            <>
              <FormSection
                title="Overview Copy & Details"
                description="Editorial paragraphs and business-specific notes displayed beside the overview photograph."
              >
                <div className="space-y-5">
                  <StringListEditor
                    idPrefix={`${slug}-overview-para`}
                    label="Overview Paragraphs"
                    addLabel="Add Paragraph"
                    items={
                      Array.isArray(activeDraft.content.paragraphs)
                        ? (activeDraft.content.paragraphs as string[])
                        : [""]
                    }
                    maxItems={6}
                    rows={3}
                    error={getFirstError(fieldErrors, "content.paragraphs")}
                    onChange={(paragraphs) =>
                      updateActiveSection({
                        content: { ...activeDraft.content, paragraphs },
                      })
                    }
                  />

                  {slug === "solar-plant" ? (
                    <StringListEditor
                      idPrefix="solar-overview-keypoints"
                      label="Key Points"
                      addLabel="Add Key Point"
                      items={
                        Array.isArray(activeDraft.content.keyPoints)
                          ? (activeDraft.content.keyPoints as string[])
                          : [""]
                      }
                      maxItems={8}
                      rows={1}
                      error={getFirstError(fieldErrors, "content.keyPoints")}
                      onChange={(keyPoints) =>
                        updateActiveSection({
                          content: { ...activeDraft.content, keyPoints },
                        })
                      }
                    />
                  ) : null}

                  {slug === "wind-mill" ? (
                    <EditorFormField
                      as="textarea"
                      id="wind-overview-note"
                      label="Provisional Scope Note"
                      rows={2}
                      value={asString(activeDraft.content.note)}
                      maxLength={400}
                      onChange={(e) =>
                        updateActiveSection({
                          content: {
                            ...activeDraft.content,
                            note: e.target.value,
                          },
                        })
                      }
                    />
                  ) : null}

                  {slug === "power-sales" ? (
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                      <EditorFormField
                        id="power-overview-summary-label"
                        label="Summary Callout Label"
                        value={asString(activeDraft.content.summaryLabel)}
                        maxLength={100}
                        onChange={(e) =>
                          updateActiveSection({
                            content: {
                              ...activeDraft.content,
                              summaryLabel: e.target.value,
                            },
                          })
                        }
                      />
                      <EditorFormField
                        as="textarea"
                        id="power-overview-summary-text"
                        label="Summary Callout Copy"
                        rows={2}
                        value={asString(activeDraft.content.summaryText)}
                        maxLength={400}
                        onChange={(e) =>
                          updateActiveSection({
                            content: {
                              ...activeDraft.content,
                              summaryText: e.target.value,
                            },
                          })
                        }
                      />
                    </div>
                  ) : null}
                </div>
              </FormSection>

              <SingleImageSection
                idPrefix={`${slug}-overview`}
                label="Overview Image"
                draft={activeDraft}
                mediaAssets={initialData.mediaAssets}
                errors={fieldErrors}
                onUpdate={updateActiveSection}
              />
            </>
          ) : null}

          {activeSection.section_key === "energy_flow_intro" ? (
            <FormSection title="Diagram Disclaimer">
              <EditorFormField
                as="textarea"
                id="power-flow-disclaimer"
                label="Conceptual Flow Disclaimer"
                rows={2}
                value={asString(activeDraft.content.disclaimer)}
                maxLength={500}
                onChange={(e) =>
                  updateActiveSection({
                    content: {
                      ...activeDraft.content,
                      disclaimer: e.target.value,
                    },
                  })
                }
              />
            </FormSection>
          ) : null}

          {activeSection.section_key === "projects_intro" ? (
            <RelatedProjectsCard items={initialData.projects} />
          ) : null}

          {activeSection.section_key === "faq_header" ? (
            <>
              <CtaFieldsSection
                idPrefix={`${slug}-faq`}
                draft={activeDraft}
                errors={fieldErrors}
                onUpdate={updateActiveSection}
              />
              <RelatedFaqsCard items={initialData.faqs} />
            </>
          ) : null}

          <StatusAndVisibilityControls
            idPrefix={`${slug}-${activeSection.section_key}`}
            isVisible={activeDraft.is_visible}
            status={activeDraft.status}
            isPlaceholder={activeDraft.is_placeholder}
            errors={fieldErrors}
            onChangeVisibility={(is_visible) =>
              updateActiveSection({ is_visible })
            }
            onChangeStatus={(status) => updateActiveSection({ status })}
            onChangePlaceholder={(is_placeholder) =>
              updateActiveSection({ is_placeholder })
            }
          />
        </div>
      ) : null}
    </SectionedEditorShell>
  );
}
