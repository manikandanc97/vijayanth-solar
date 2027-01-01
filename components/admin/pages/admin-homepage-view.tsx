"use client";

import {
  AlertTriangle,
  Building2,
  EyeOff,
  FileText,
  FolderKanban,
  Gauge,
  Globe,
  HelpCircle,
  MessageSquareQuote,
  PhoneCall,
  ShieldCheck,
  Sparkles,
  Star,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  AdminPageHeader,
  ConfirmDialog,
  EditModeActions,
  EditModeFieldset,
  StatusBadge,
  useAdminToast,
} from "@/components/admin";
import {
  AboutPreviewStructuredEditor,
  asRecord,
  BlogsInsightsStructuredEditor,
  CommonHeadingFields,
  ContactStructuredEditor,
  CtaFieldsSection,
  DerivedCapacitySummaryCard,
  EnergyFootprintStructuredEditor,
  GoogleReviewsStructuredEditor,
  PageSeoEditor,
  RelatedBlogsCard,
  RelatedBusinessesCard,
  RelatedFaqsCard,
  RelatedProjectsCard,
  RelatedReviewsCard,
  sectionNavDotClass,
  SingleImageSection,
  StatusAndVisibilityControls,
  WhyChooseUsStructuredEditor,
  type FieldErrors,
  type PageSeoDraft,
  type SectionDraft,
} from "@/components/admin/pages/section-editors";
import { cn } from "@/lib/utils/cn";
import type {
  PageEditorData,
  PageRow,
  PageSectionRow,
} from "@/services/admin-pages.service";

interface EditorNavItem {
  id: string;
  label: string;
  subtitle: string;
  icon: typeof Sparkles;
  isPageSeo?: boolean;
}

const SECTION_META: Record<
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

function buildPageSeoDraft(page: PageRow): PageSeoDraft {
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

export function AdminHomepageView({
  initialData,
}: {
  initialData: PageEditorData;
}) {
  const { toast } = useAdminToast();

  const visibleSections = initialData.sections;
  const [page, setPage] = useState<PageRow>(initialData.page);
  const [sections, setSections] = useState<PageSectionRow[]>(visibleSections);
  const [activeKey, setActiveKey] = useState<string>(
    visibleSections[0]?.section_key ?? "seo",
  );

  const [sectionDrafts, setSectionDrafts] = useState<
    Record<string, SectionDraft>
  >(() =>
    Object.fromEntries(
      visibleSections.map((s) => [s.section_key, buildSectionDraft(s)]),
    ),
  );
  const [seoDraft, setSeoDraft] = useState<PageSeoDraft>(() =>
    buildPageSeoDraft(initialData.page),
  );

  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [pendingSwitchKey, setPendingSwitchKey] = useState<string | null>(null);
  const prevActiveKeyRef = useRef(activeKey);
  const wasSavingRef = useRef(false);

  useEffect(() => {
    if (prevActiveKeyRef.current !== activeKey) {
      prevActiveKeyRef.current = activeKey;
      setIsEditing(false);
    }
  }, [activeKey]);

  const navItems: EditorNavItem[] = useMemo(() => {
    const items: EditorNavItem[] = sections.map((section) => {
      const meta = SECTION_META[section.section_key] ?? {
        label: section.section_key.replace(/[_-]/g, " "),
        subtitle: "Page section",
        icon: MessageSquareQuote,
      };
      return {
        id: section.section_key,
        label: meta.label,
        subtitle: meta.subtitle,
        icon: meta.icon,
      };
    });

    items.push({
      id: "seo",
      label: "Page SEO",
      subtitle: "Title, meta, canonical & OG",
      icon: Globe,
      isPageSeo: true,
    });

    return items;
  }, [sections]);

  const activeSection = useMemo(
    () => sections.find((s) => s.section_key === activeKey) ?? null,
    [sections, activeKey],
  );

  const isSectionDirty = (sectionKey: string): boolean => {
    if (sectionKey === "seo") {
      return (
        JSON.stringify(seoDraft) !== JSON.stringify(buildPageSeoDraft(page))
      );
    }
    const base = sections.find((s) => s.section_key === sectionKey);
    const draft = sectionDrafts[sectionKey];
    if (!base || !draft) return false;
    return JSON.stringify(draft) !== JSON.stringify(buildSectionDraft(base));
  };

  const activeDirty = isSectionDirty(activeKey);

  useEffect(() => {
    if (wasSavingRef.current && !isSaving && !activeDirty && !saveError) {
      setIsEditing(false);
    }
    wasSavingRef.current = isSaving;
  }, [isSaving, activeDirty, saveError]);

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
    if (activeKey === "seo") {
      setSeoDraft(buildPageSeoDraft(page));
    } else if (activeSection) {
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

  const updateActiveSectionDraft = (patch: Partial<SectionDraft>) => {
    setSectionDrafts((prev) => {
      const current = prev[activeKey];
      if (!current) return prev;
      return {
        ...prev,
        [activeKey]: { ...current, ...patch },
      };
    });
    if (saveError) setSaveError(null);
  };

  const handleSave = async () => {
    setIsSaving(true);
    setSaveError(null);
    setFieldErrors({});

    try {
      if (activeKey === "seo") {
        const res = await fetch(`/api/admin/pages/${page.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          cache: "no-store",
          body: JSON.stringify({
            title: seoDraft.title,
            seo_title: emptyToNull(seoDraft.seo_title),
            seo_description: emptyToNull(seoDraft.seo_description),
            canonical_path: emptyToNull(seoDraft.canonical_path),
            og_image_id: seoDraft.og_image_id,
            no_index: seoDraft.no_index,
            status: seoDraft.status,
            is_placeholder: seoDraft.is_placeholder,
          }),
        });

        const payload = (await res.json()) as {
          ok: boolean;
          data?: PageRow;
          error?: { message?: string; fieldErrors?: FieldErrors };
        };

        if (!res.ok || !payload.ok || !payload.data) {
          setFieldErrors(payload.error?.fieldErrors ?? {});
          setSaveError(payload.error?.message ?? "Failed to save Page SEO.");
          toast({
            variant: "error",
            title: "Could not save Page SEO",
            description:
              payload.error?.message ?? "Please review the highlighted fields.",
          });
          return;
        }

        setPage(payload.data);
        setSeoDraft(buildPageSeoDraft(payload.data));
        toast({
          variant: "success",
          title: "Page SEO saved",
          description: "Homepage metadata has been updated.",
        });
        return;
      }

      if (!activeSection) return;
      const draft = sectionDrafts[activeSection.section_key];
      if (!draft) return;

      const res = await fetch(
        `/api/admin/pages/${page.id}/sections/${activeSection.id}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          cache: "no-store",
          body: JSON.stringify({
            eyebrow: emptyToNull(draft.eyebrow),
            heading: emptyToNull(draft.heading),
            heading_accent: emptyToNull(draft.heading_accent),
            description: emptyToNull(draft.description),
            cta_label: emptyToNull(draft.cta_label),
            cta_href: emptyToNull(draft.cta_href),
            secondary_cta_label: emptyToNull(draft.secondary_cta_label),
            secondary_cta_href: emptyToNull(draft.secondary_cta_href),
            image_id: draft.image_id,
            is_visible: draft.is_visible,
            status: draft.status,
            is_placeholder: draft.is_placeholder,
            content: draft.content,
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
          title: "Could not save section",
          description:
            payload.error?.message ?? "Please review the highlighted fields.",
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
        description: `${SECTION_META[saved.section_key]?.label ?? saved.section_key} updated in Supabase.`,
      });
    } catch {
      setSaveError("Network error while saving changes. Please try again.");
      toast({
        variant: "error",
        title: "Network error",
        description: "Unable to reach the server. Please try again.",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const activeDraft =
    activeKey !== "seo" ? (sectionDrafts[activeKey] ?? null) : null;
  const activeMeta =
    activeKey === "seo"
      ? { label: "Page SEO", subtitle: "Title, meta, canonical & OG" }
      : (SECTION_META[activeKey] ?? {
          label: activeKey,
          subtitle: "Homepage section",
        });

  return (
    <div className="flex flex-col gap-6">
      <AdminPageHeader
        breadcrumbs={[
          { label: "Dashboard", href: "/admin" },
          { label: "Homepage" },
        ]}
        title="Homepage Content"
        description="Edit homepage copy, images, links, visibility, and SEO metadata. Public rendering remains static until the final cutover step."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge status={page.status} />
          </div>
        }
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left column: Fixed/sticky section navigation */}
        <aside
          aria-label="Homepage sections"
          className="lg:sticky lg:top-22 lg:col-span-3 lg:self-start"
        >
          <div className="flex flex-col rounded-card border border-subtle bg-surface-white p-3 lg:max-h-admin-section-nav lg:pr-1.5">
            <p className="shrink-0 px-3 pt-1 pb-2 text-xs font-semibold tracking-wider text-text-secondary uppercase">
              Sections ({navItems.length})
            </p>
            <nav
              aria-label="Homepage section switcher"
              className="admin-light-scroll flex gap-1.5 overflow-x-auto pb-1 lg:min-h-0 lg:flex-col lg:overflow-x-hidden lg:overflow-y-auto lg:pr-2 lg:pb-1"
            >
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = item.id === activeKey;
                const dirty = isSectionDirty(item.id);
                const sectionRow = item.isPageSeo
                  ? null
                  : sections.find((s) => s.section_key === item.id);
                const isVisible = sectionRow ? sectionRow.is_visible : true;

                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-current={isActive ? "true" : undefined}
                    onClick={() => requestSwitch(item.id)}
                    className={cn(
                      "flex min-h-11 shrink-0 items-center justify-between gap-2.5 rounded-button px-3 py-2.5 text-left transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring lg:w-full",
                      isActive
                        ? "bg-forest text-cream"
                        : "text-forest hover:bg-cream",
                    )}
                  >
                    <span className="flex min-w-0 items-center gap-2.5">
                      <Icon
                        className={cn(
                          "h-4 w-4 shrink-0",
                          isActive ? "text-coral" : "text-text-secondary",
                        )}
                        aria-hidden="true"
                      />
                      <span className="min-w-0">
                        <span className="block truncate text-supporting font-medium">
                          {item.label}
                        </span>
                        <span
                          className={cn(
                            "hidden truncate text-xs lg:block",
                            isActive
                              ? "text-text-inverse-muted"
                              : "text-text-secondary",
                          )}
                        >
                          {item.subtitle}
                        </span>
                      </span>
                    </span>
                    <span className="flex shrink-0 items-center gap-1.5">
                      {!isVisible ? (
                        <EyeOff
                          className={cn(
                            "h-3.5 w-3.5",
                            isActive
                              ? "text-text-inverse-muted"
                              : "text-text-secondary",
                          )}
                          aria-label="Hidden"
                        />
                      ) : null}
                      <span
                        aria-hidden="true"
                        className={cn(
                          "h-2 w-2 rounded-full",
                          sectionNavDotClass(dirty, isVisible),
                        )}
                      />
                    </span>
                  </button>
                );
              })}
            </nav>
          </div>
        </aside>

        {/* Right column: Section-specific form */}
        <div className="min-w-0 space-y-5 lg:col-span-9">
          {/* Active section header & action bar */}
          <div className="flex flex-col gap-4 rounded-card border border-subtle bg-surface-white p-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-2.5">
                <h2 className="text-feature-title font-display font-semibold text-forest">
                  {activeMeta.label}
                </h2>
                {activeDirty ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-warning-surface px-2.5 py-0.5 text-xs font-medium text-warning">
                    <AlertTriangle className="h-3 w-3" aria-hidden="true" />
                    Unsaved changes
                  </span>
                ) : null}
                {activeSection ? (
                  <StatusBadge status={activeSection.status} />
                ) : (
                  <StatusBadge status={page.status} />
                )}
              </div>
              <p className="text-supporting text-text-secondary">
                {activeMeta.subtitle}
              </p>
            </div>

            <EditModeActions
              isEditing={isEditing}
              isDirty={activeDirty}
              isSaving={isSaving}
              saveLabel="Save Changes"
              onEdit={() => setIsEditing(true)}
              onCancel={() => {
                handleDiscard();
                setIsEditing(false);
              }}
              onSave={() => {
                void handleSave();
              }}
            />
          </div>

          {saveError ? (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-card border border-error/30 bg-error-surface px-4 py-3 text-supporting text-error"
            >
              <AlertTriangle
                className="mt-0.5 h-4 w-4 shrink-0"
                aria-hidden="true"
              />
              <span>{saveError}</span>
            </div>
          ) : null}

          <EditModeFieldset isEditing={isEditing}>
            {/* Section-specific forms */}
            {activeKey === "seo" ? (
              <PageSeoEditor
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
                  idPrefix={activeSection.section_key}
                  draft={activeDraft}
                  errors={fieldErrors}
                  showAccent={activeSection.section_key !== "hero"}
                  onUpdate={updateActiveSectionDraft}
                />

                {activeSection.section_key === "hero" ? (
                  <>
                    <CtaFieldsSection
                      idPrefix="hero"
                      draft={activeDraft}
                      errors={fieldErrors}
                      showSecondary
                      onUpdate={updateActiveSectionDraft}
                    />
                    <SingleImageSection
                      idPrefix="hero"
                      label="Hero Banner Image"
                      draft={activeDraft}
                      mediaAssets={initialData.mediaAssets}
                      errors={fieldErrors}
                      onUpdate={updateActiveSectionDraft}
                    />
                  </>
                ) : null}

                {activeSection.section_key === "about_preview" ? (
                  <>
                    <CtaFieldsSection
                      idPrefix="about-preview"
                      draft={activeDraft}
                      errors={fieldErrors}
                      showSecondary
                      onUpdate={updateActiveSectionDraft}
                    />
                    <AboutPreviewStructuredEditor
                      draft={activeDraft}
                      mediaAssets={initialData.mediaAssets}
                      errors={fieldErrors}
                      onUpdate={updateActiveSectionDraft}
                    />
                  </>
                ) : null}

                {activeSection.section_key === "businesses_intro" ? (
                  <RelatedBusinessesCard
                    items={initialData.related.businesses}
                  />
                ) : null}

                {activeSection.section_key === "featured_projects" ? (
                  <>
                    <CtaFieldsSection
                      idPrefix="featured-projects"
                      draft={activeDraft}
                      errors={fieldErrors}
                      onUpdate={updateActiveSectionDraft}
                    />
                    <SingleImageSection
                      idPrefix="featured-projects"
                      label="Section Background Image"
                      draft={activeDraft}
                      mediaAssets={initialData.mediaAssets}
                      errors={fieldErrors}
                      onUpdate={updateActiveSectionDraft}
                    />
                    <RelatedProjectsCard items={initialData.related.projects} />
                  </>
                ) : null}

                {activeSection.section_key === "energy_footprint" ? (
                  <>
                    <DerivedCapacitySummaryCard
                      capacity={initialData.related.capacity}
                    />
                    <EnergyFootprintStructuredEditor
                      draft={activeDraft}
                      errors={fieldErrors}
                      onUpdate={updateActiveSectionDraft}
                    />
                    <CtaFieldsSection
                      idPrefix="energy-footprint"
                      draft={activeDraft}
                      errors={fieldErrors}
                      onUpdate={updateActiveSectionDraft}
                    />
                  </>
                ) : null}

                {activeSection.section_key === "why_choose_us" ? (
                  <>
                    <SingleImageSection
                      idPrefix="why-choose-us"
                      label="Editorial Photograph"
                      draft={activeDraft}
                      mediaAssets={initialData.mediaAssets}
                      errors={fieldErrors}
                      onUpdate={updateActiveSectionDraft}
                    />
                    <WhyChooseUsStructuredEditor
                      draft={activeDraft}
                      errors={fieldErrors}
                      onUpdate={updateActiveSectionDraft}
                    />
                    <CtaFieldsSection
                      idPrefix="why-choose-us"
                      draft={activeDraft}
                      errors={fieldErrors}
                      onUpdate={updateActiveSectionDraft}
                    />
                  </>
                ) : null}

                {activeSection.section_key === "contact_section" ? (
                  <ContactStructuredEditor
                    draft={activeDraft}
                    errors={fieldErrors}
                    onUpdate={updateActiveSectionDraft}
                  />
                ) : null}

                {activeSection.section_key === "google_reviews" ? (
                  <>
                    <GoogleReviewsStructuredEditor
                      draft={activeDraft}
                      errors={fieldErrors}
                      onUpdate={updateActiveSectionDraft}
                    />
                    <CtaFieldsSection
                      idPrefix="google-reviews"
                      draft={activeDraft}
                      errors={fieldErrors}
                      onUpdate={updateActiveSectionDraft}
                    />
                    <RelatedReviewsCard items={initialData.related.reviews} />
                  </>
                ) : null}

                {activeSection.section_key === "blogs_insights" ? (
                  <>
                    <BlogsInsightsStructuredEditor
                      draft={activeDraft}
                      errors={fieldErrors}
                      onUpdate={updateActiveSectionDraft}
                    />
                    <CtaFieldsSection
                      idPrefix="blogs-insights"
                      draft={activeDraft}
                      errors={fieldErrors}
                      onUpdate={updateActiveSectionDraft}
                    />
                    <RelatedBlogsCard items={initialData.related.blogs} />
                  </>
                ) : null}

                {activeSection.section_key === "faq_header" ? (
                  <>
                    <CtaFieldsSection
                      idPrefix="faq-header"
                      draft={activeDraft}
                      errors={fieldErrors}
                      onUpdate={updateActiveSectionDraft}
                    />
                    <RelatedFaqsCard items={initialData.related.faqs} />
                  </>
                ) : null}

                <StatusAndVisibilityControls
                  idPrefix={activeSection.section_key}
                  isVisible={activeDraft.is_visible}
                  status={activeDraft.status}
                  isPlaceholder={activeDraft.is_placeholder}
                  errors={fieldErrors}
                  onChangeVisibility={(is_visible) =>
                    updateActiveSectionDraft({ is_visible })
                  }
                  onChangeStatus={(status) =>
                    updateActiveSectionDraft({ status })
                  }
                  onChangePlaceholder={(is_placeholder) =>
                    updateActiveSectionDraft({ is_placeholder })
                  }
                />
              </div>
            ) : null}
          </EditModeFieldset>
        </div>
      </div>

      <ConfirmDialog
        open={pendingSwitchKey !== null}
        onOpenChange={(open) => {
          if (!open) setPendingSwitchKey(null);
        }}
        title="Unsaved changes"
        description="You have unsaved edits in the current section. Switching sections will discard those changes."
        confirmLabel="Discard & Switch"
        cancelLabel="Stay Here"
        variant="danger"
        onConfirm={() => {
          if (!pendingSwitchKey) return;
          if (activeKey === "seo") {
            setSeoDraft(buildPageSeoDraft(page));
          } else if (activeSection) {
            setSectionDrafts((prev) => ({
              ...prev,
              [activeSection.section_key]: buildSectionDraft(activeSection),
            }));
          }
          setSaveError(null);
          setFieldErrors({});
          setActiveKey(pendingSwitchKey);
          setPendingSwitchKey(null);
        }}
      />
    </div>
  );
}
