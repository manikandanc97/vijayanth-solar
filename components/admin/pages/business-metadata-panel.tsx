"use client";

import type { Dispatch, SetStateAction } from "react";
import { FormSection } from "@/components/admin";
import {
  EditorFormField,
  getFirstError,
  StatusAndVisibilityControls,
  type FieldErrors,
} from "@/components/admin/pages/section-editors/shared-fields";
import { MediaAssetPicker } from "@/components/admin/settings/media-asset-picker";
import type { MediaAssetOption } from "@/services/admin-settings.service";
import type { BusinessDraft } from "./business-detail-utils";

export function BusinessMetadataPanel({
  businessDraft,
  setBusinessDraft,
  mediaAssets,
  fieldErrors,
}: {
  businessDraft: BusinessDraft;
  setBusinessDraft: Dispatch<SetStateAction<BusinessDraft>>;
  mediaAssets: readonly MediaAssetOption[];
  fieldErrors: FieldErrors;
}) {
  return (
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
            assets={mediaAssets}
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
  );
}
