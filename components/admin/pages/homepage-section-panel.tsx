"use client";

import { AboutPreviewStructuredEditor } from "@/components/admin/pages/section-editors/about-preview-editor";
import {
  BlogsInsightsStructuredEditor,
  ContactStructuredEditor,
  EnergyFootprintStructuredEditor,
  GoogleReviewsStructuredEditor,
  SingleImageSection,
  WhyChooseUsStructuredEditor,
} from "@/components/admin/pages/section-editors/home-structured-editors";
import {
  CommonHeadingFields,
  CtaFieldsSection,
  StatusAndVisibilityControls,
  type FieldErrors,
  type SectionDraft,
} from "@/components/admin/pages/section-editors/shared-fields";
import {
  DerivedCapacitySummaryCard,
  RelatedBlogsCard,
  RelatedBusinessesCard,
  RelatedFaqsCard,
  RelatedProjectsCard,
  RelatedReviewsCard,
} from "@/components/admin/pages/section-editors/related-cards";
import type {
  PageEditorData,
  PageSectionRow,
} from "@/services/admin-pages.service";

export function HomepageSectionPanel({
  activeSection,
  activeDraft,
  initialData,
  fieldErrors,
  onUpdate,
}: {
  activeSection: PageSectionRow;
  activeDraft: SectionDraft;
  initialData: PageEditorData;
  fieldErrors: FieldErrors;
  onUpdate: (patch: Partial<SectionDraft>) => void;
}) {
  return (
    <div className="space-y-5">
      <CommonHeadingFields
        idPrefix={activeSection.section_key}
        draft={activeDraft}
        errors={fieldErrors}
        showAccent={activeSection.section_key !== "hero"}
        onUpdate={onUpdate}
      />

      {activeSection.section_key === "hero" ? (
        <>
          <CtaFieldsSection
            idPrefix="hero"
            draft={activeDraft}
            errors={fieldErrors}
            showSecondary
            onUpdate={onUpdate}
          />
          <SingleImageSection
            idPrefix="hero"
            label="Hero Banner Image"
            draft={activeDraft}
            mediaAssets={initialData.mediaAssets}
            errors={fieldErrors}
            onUpdate={onUpdate}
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
            onUpdate={onUpdate}
          />
          <AboutPreviewStructuredEditor
            draft={activeDraft}
            mediaAssets={initialData.mediaAssets}
            errors={fieldErrors}
            onUpdate={onUpdate}
          />
        </>
      ) : null}

      {activeSection.section_key === "businesses_intro" ? (
        <RelatedBusinessesCard items={initialData.related.businesses} />
      ) : null}

      {activeSection.section_key === "featured_projects" ? (
        <>
          <CtaFieldsSection
            idPrefix="featured-projects"
            draft={activeDraft}
            errors={fieldErrors}
            onUpdate={onUpdate}
          />
          <SingleImageSection
            idPrefix="featured-projects"
            label="Section Background Image"
            draft={activeDraft}
            mediaAssets={initialData.mediaAssets}
            errors={fieldErrors}
            onUpdate={onUpdate}
          />
          <RelatedProjectsCard items={initialData.related.projects} />
        </>
      ) : null}

      {activeSection.section_key === "energy_footprint" ? (
        <>
          <DerivedCapacitySummaryCard capacity={initialData.related.capacity} />
          <EnergyFootprintStructuredEditor
            draft={activeDraft}
            errors={fieldErrors}
            onUpdate={onUpdate}
          />
          <CtaFieldsSection
            idPrefix="energy-footprint"
            draft={activeDraft}
            errors={fieldErrors}
            onUpdate={onUpdate}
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
            onUpdate={onUpdate}
          />
          <WhyChooseUsStructuredEditor
            draft={activeDraft}
            errors={fieldErrors}
            onUpdate={onUpdate}
          />
          <CtaFieldsSection
            idPrefix="why-choose-us"
            draft={activeDraft}
            errors={fieldErrors}
            onUpdate={onUpdate}
          />
        </>
      ) : null}

      {activeSection.section_key === "contact_section" ? (
        <ContactStructuredEditor
          draft={activeDraft}
          errors={fieldErrors}
          onUpdate={onUpdate}
        />
      ) : null}

      {activeSection.section_key === "google_reviews" ? (
        <>
          <GoogleReviewsStructuredEditor
            draft={activeDraft}
            errors={fieldErrors}
            onUpdate={onUpdate}
          />
          <CtaFieldsSection
            idPrefix="google-reviews"
            draft={activeDraft}
            errors={fieldErrors}
            onUpdate={onUpdate}
          />
          <RelatedReviewsCard items={initialData.related.reviews} />
        </>
      ) : null}

      {activeSection.section_key === "blogs_insights" ? (
        <>
          <BlogsInsightsStructuredEditor
            draft={activeDraft}
            errors={fieldErrors}
            onUpdate={onUpdate}
          />
          <CtaFieldsSection
            idPrefix="blogs-insights"
            draft={activeDraft}
            errors={fieldErrors}
            onUpdate={onUpdate}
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
            onUpdate={onUpdate}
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
        onChangeVisibility={(is_visible) => onUpdate({ is_visible })}
        onChangeStatus={(status) => onUpdate({ status })}
        onChangePlaceholder={(is_placeholder) => onUpdate({ is_placeholder })}
      />
    </div>
  );
}
