"use client";

import {
  Building2,
  Compass,
  Globe,
  Layers,
  Leaf,
  ShieldCheck,
  Sparkles,
  Target,
} from "lucide-react";
import { useMemo, useState } from "react";
import { StatusBadge, useAdminToast } from "@/components/admin";
import {
  AboutApproachStructuredEditor,
  AboutCoreValuesStructuredEditor,
  AboutPortfolioStructuredEditor,
  AboutStoryStructuredEditor,
  AboutSustainabilityStructuredEditor,
  AboutVisionMissionStructuredEditor,
} from "@/components/admin/pages/about-section-editors";
import {
  SectionedEditorShell,
  type EditorNavItem,
} from "@/components/admin/pages/editor-shell";
import {
  asRecord,
  CommonHeadingFields,
  CtaFieldsSection,
  PageHeroEditor,
  PageSeoEditor,
  SingleImageSection,
  StatusAndVisibilityControls,
  type FieldErrors,
  type PageHeroBreadcrumb,
  type PageHeroDraft,
  type PageSeoDraft,
  type SectionDraft,
} from "@/components/admin/pages/section-editors";
import type {
  PageEditorData,
  PageRow,
  PageSectionRow,
} from "@/services/admin-pages.service";

const ABOUT_SECTION_META: Record<
  string,
  { label: string; subtitle: string; icon: typeof Sparkles }
> = {
  story: {
    label: "Company Story",
    subtitle: "Introduction, images & highlight",
    icon: Building2,
  },
  vision_mission: {
    label: "Vision & Mission",
    subtitle: "Direction cards & pillars",
    icon: Target,
  },
  portfolio: {
    label: "Energy Portfolio",
    subtitle: "Solar, Wind & Power overview",
    icon: Layers,
  },
  core_values: {
    label: "Core Values",
    subtitle: "Enduring principles grid",
    icon: ShieldCheck,
  },
  approach: {
    label: "Our Approach",
    subtitle: "Four-stage methodology",
    icon: Compass,
  },
  sustainability: {
    label: "Sustainability",
    subtitle: "Commitments, image & CTA",
    icon: Leaf,
  },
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

export function AdminAboutView({
  initialData,
}: {
  initialData: PageEditorData;
}) {
  const { toast } = useAdminToast();
  const [page, setPage] = useState<PageRow>(initialData.page);
  const [sections, setSections] = useState<PageSectionRow[]>(
    initialData.sections,
  );
  const [activeKey, setActiveKey] = useState<string>("hero");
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

  const isDirtyForKey = (key: string): boolean => {
    if (key === "hero") {
      return JSON.stringify(heroDraft) !== JSON.stringify(buildHeroDraft(page));
    }
    if (key === "seo") {
      return JSON.stringify(seoDraft) !== JSON.stringify(buildSeoDraft(page));
    }
    const base = sections.find((s) => s.section_key === key);
    const draft = sectionDrafts[key];
    if (!base || !draft) return false;
    return JSON.stringify(draft) !== JSON.stringify(buildSectionDraft(base));
  };

  const navItems: EditorNavItem[] = useMemo(() => {
    const items: EditorNavItem[] = [
      {
        id: "hero",
        label: "Hero & Breadcrumbs",
        subtitle: "Banner title, image & trail",
        icon: Sparkles,
        isVisible: true,
        isDirty:
          JSON.stringify(heroDraft) !== JSON.stringify(buildHeroDraft(page)),
      },
      ...sections.map((section) => {
        const meta = ABOUT_SECTION_META[section.section_key] ?? {
          label: section.section_key.replace(/[_-]/g, " "),
          subtitle: "About section",
          icon: Building2,
        };
        const draft = sectionDrafts[section.section_key];
        return {
          id: section.section_key,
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
  }, [heroDraft, page, sections, sectionDrafts, seoDraft]);

  const activeSection = useMemo(
    () => sections.find((s) => s.section_key === activeKey) ?? null,
    [sections, activeKey],
  );
  const activeDraft =
    activeKey !== "hero" && activeKey !== "seo"
      ? (sectionDrafts[activeKey] ?? null)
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
    if (activeKey === "hero") setHeroDraft(buildHeroDraft(page));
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
    setSectionDrafts((prev) => {
      const current = prev[activeKey];
      if (!current) return prev;
      return { ...prev, [activeKey]: { ...current, ...patch } };
    });
    if (saveError) setSaveError(null);
  };

  const handleSave = async () => {
    setIsSaving(true);
    setSaveError(null);
    setFieldErrors({});

    try {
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
            description:
              payload.error?.message ?? "Please review highlighted fields.",
          });
          return;
        }
        setPage(payload.data);
        setHeroDraft(buildHeroDraft(payload.data));
        setSeoDraft(buildSeoDraft(payload.data));
        toast({
          variant: "success",
          title: activeKey === "hero" ? "Hero saved" : "Page SEO saved",
          description: "About Us page updated in Supabase.",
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
        setSaveError(
          payload.error?.message ?? "Failed to save section changes.",
        );
        toast({
          variant: "error",
          title: "Save failed",
          description:
            payload.error?.message ?? "Please review highlighted fields.",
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
        description: `${activeMeta.label} updated in Supabase.`,
      });
    } catch {
      setSaveError("Network error while saving changes. Please try again.");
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
        { label: "About Us" },
      ]}
      title="About Us Content"
      description="Manage company introduction, vision & mission, portfolio overview, values, approach, sustainability, and SEO."
      headerActions={
        page.is_placeholder ? (
          <span className="rounded-full bg-warning-surface px-3 py-1 text-xs font-medium text-warning">
            Provisional / Draft
          </span>
        ) : (
          <StatusBadge status={page.status} />
        )
      }
      navAriaLabel="About Us sections"
      navItems={navItems}
      activeKey={activeKey}
      activeTitle={activeMeta.label}
      activeSubtitle={activeMeta.subtitle}
      activeStatus={activeSection ? activeSection.status : page.status}
      activeDirty={activeDirty}
      isSaving={isSaving}
      saveError={saveError}
      pendingSwitchKey={pendingSwitchKey}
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
      {activeKey === "hero" ? (
        <PageHeroEditor
          idPrefix="about"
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
          pageLabel="About Us"
          draft={seoDraft}
          mediaAssets={initialData.mediaAssets}
          errors={fieldErrors}
          onUpdate={(patch) => {
            setSeoDraft((prev) => ({ ...prev, ...patch }));
            if (saveError) setSaveError(null);
          }}
        />
      ) : activeSection && activeDraft ? (
        <div className="space-y-5">
          <CommonHeadingFields
            idPrefix={`about-${activeSection.section_key}`}
            draft={activeDraft}
            errors={fieldErrors}
            onUpdate={updateActiveSection}
          />

          {activeSection.section_key === "story" ? (
            <AboutStoryStructuredEditor
              draft={activeDraft}
              mediaAssets={initialData.mediaAssets}
              errors={fieldErrors}
              onUpdate={updateActiveSection}
            />
          ) : null}

          {activeSection.section_key === "vision_mission" ? (
            <AboutVisionMissionStructuredEditor
              draft={activeDraft}
              errors={fieldErrors}
              onUpdate={updateActiveSection}
            />
          ) : null}

          {activeSection.section_key === "portfolio" ? (
            <AboutPortfolioStructuredEditor
              draft={activeDraft}
              mediaAssets={initialData.mediaAssets}
              errors={fieldErrors}
              onUpdate={updateActiveSection}
            />
          ) : null}

          {activeSection.section_key === "core_values" ? (
            <AboutCoreValuesStructuredEditor
              draft={activeDraft}
              errors={fieldErrors}
              onUpdate={updateActiveSection}
            />
          ) : null}

          {activeSection.section_key === "approach" ? (
            <AboutApproachStructuredEditor
              draft={activeDraft}
              errors={fieldErrors}
              onUpdate={updateActiveSection}
            />
          ) : null}

          {activeSection.section_key === "sustainability" ? (
            <>
              <AboutSustainabilityStructuredEditor
                draft={activeDraft}
                errors={fieldErrors}
                onUpdate={updateActiveSection}
              />
              <CtaFieldsSection
                idPrefix="about-sustainability"
                draft={activeDraft}
                errors={fieldErrors}
                onUpdate={updateActiveSection}
              />
              <SingleImageSection
                idPrefix="about-sustainability"
                label="Sustainability Banner Image"
                draft={activeDraft}
                mediaAssets={initialData.mediaAssets}
                errors={fieldErrors}
                onUpdate={updateActiveSection}
              />
            </>
          ) : null}

          <StatusAndVisibilityControls
            idPrefix={`about-${activeSection.section_key}`}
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
