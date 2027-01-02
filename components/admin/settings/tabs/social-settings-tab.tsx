"use client";

import { ArrowDown, ArrowUp, Eye, EyeOff } from "lucide-react";
import type { Dispatch, SetStateAction } from "react";
import { FormField, FormSection } from "@/components/admin";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatPlatformLabel, type SocialLinkDraft } from "../settings-utils";

export function SocialSettingsTab({
  orderedSocial,
  socialDraft,
  fieldErrors,
  setSocialDraft,
  onMoveSocialItem,
}: {
  orderedSocial: readonly SocialLinkDraft[];
  socialDraft: readonly SocialLinkDraft[];
  fieldErrors: Record<string, string>;
  setSocialDraft: Dispatch<SetStateAction<SocialLinkDraft[]>>;
  onMoveSocialItem: (id: string, direction: -1 | 1) => void;
}) {
  return (
    <FormSection
      title="Social Links"
      description="Manage existing social channels, URLs, verification flags, visibility, and display order. Keep unavailable or unverified links hidden before public rollout."
    >
      <div className="flex flex-col gap-4 md:col-span-2">
        {orderedSocial.map((item, idx) => {
          const originalIndex = socialDraft.findIndex(
            (row) => row.id === item.id,
          );
          const labelError = fieldErrors[`social.items.${originalIndex}.label`];
          const hrefError = fieldErrors[`social.items.${originalIndex}.href`];

          return (
            <div
              key={item.id}
              className="flex flex-col gap-4 rounded-card border border-subtle bg-cream/40 p-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-subtle pb-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex h-7 w-7 items-center justify-center rounded-button bg-forest text-xs font-semibold text-cream tabular-nums">
                    {item.display_order}
                  </span>
                  <span className="text-supporting font-semibold text-forest">
                    {formatPlatformLabel(item.platform)}
                  </span>
                  {item.is_verified ? (
                    <span className="rounded-full bg-success-surface px-2.5 py-0.5 text-xs font-medium text-success">
                      Verified
                    </span>
                  ) : (
                    <span className="rounded-full bg-warning-surface px-2.5 py-0.5 text-xs font-medium text-warning">
                      Unverified
                    </span>
                  )}
                  {!item.is_visible ? (
                    <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-text-secondary">
                      Hidden
                    </span>
                  ) : null}
                </div>

                <div className="flex items-center gap-1.5">
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    aria-label={`Move ${item.label} up`}
                    disabled={idx === 0}
                    onClick={() => onMoveSocialItem(item.id, -1)}
                    className="h-9 w-9"
                  >
                    <ArrowUp className="h-4 w-4" aria-hidden="true" />
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    aria-label={`Move ${item.label} down`}
                    disabled={idx === orderedSocial.length - 1}
                    onClick={() => onMoveSocialItem(item.id, 1)}
                    className="h-9 w-9"
                  >
                    <ArrowDown className="h-4 w-4" aria-hidden="true" />
                  </Button>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <FormField
                  id={`social-label-${item.id}`}
                  label="Display Label"
                  required
                  error={labelError}
                >
                  <Input
                    id={`social-label-${item.id}`}
                    value={item.label}
                    onChange={(e) => {
                      const val = e.target.value;
                      setSocialDraft((prev) =>
                        prev.map((row) =>
                          row.id === item.id ? { ...row, label: val } : row,
                        ),
                      );
                    }}
                    aria-invalid={Boolean(labelError)}
                  />
                </FormField>

                <FormField
                  id={`social-href-${item.id}`}
                  label="Profile URL"
                  hint="Use https://, mailto:, or tel: — leave blank if unavailable."
                  error={hrefError}
                >
                  <Input
                    id={`social-href-${item.id}`}
                    type="url"
                    value={item.href}
                    placeholder="https://..."
                    onChange={(e) => {
                      const val = e.target.value;
                      setSocialDraft((prev) =>
                        prev.map((row) =>
                          row.id === item.id ? { ...row, href: val } : row,
                        ),
                      );
                    }}
                    aria-invalid={Boolean(hrefError)}
                  />
                </FormField>
              </div>

              <div className="flex flex-wrap items-center gap-6">
                <label className="inline-flex min-h-10 cursor-pointer items-center gap-2 text-supporting text-forest">
                  <input
                    type="checkbox"
                    checked={item.is_visible}
                    onChange={(e) => {
                      const checked = e.target.checked;
                      setSocialDraft((prev) =>
                        prev.map((row) =>
                          row.id === item.id
                            ? { ...row, is_visible: checked }
                            : row,
                        ),
                      );
                    }}
                    className="h-4 w-4 rounded accent-forest"
                  />
                  <span className="inline-flex items-center gap-1.5">
                    {item.is_visible ? (
                      <Eye className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <EyeOff className="h-4 w-4" aria-hidden="true" />
                    )}
                    Visible
                  </span>
                </label>

                <label className="inline-flex min-h-10 cursor-pointer items-center gap-2 text-supporting text-forest">
                  <input
                    type="checkbox"
                    checked={item.is_verified}
                    onChange={(e) => {
                      const checked = e.target.checked;
                      setSocialDraft((prev) =>
                        prev.map((row) =>
                          row.id === item.id
                            ? { ...row, is_verified: checked }
                            : row,
                        ),
                      );
                    }}
                    className="h-4 w-4 rounded accent-forest"
                  />
                  <span>Verified URL</span>
                </label>
              </div>
            </div>
          );
        })}
      </div>
    </FormSection>
  );
}
