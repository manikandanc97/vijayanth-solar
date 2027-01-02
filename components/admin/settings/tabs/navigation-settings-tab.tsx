"use client";

import { ArrowDown, ArrowUp } from "lucide-react";
import type { Dispatch, SetStateAction } from "react";
import { FormField, FormSection } from "@/components/admin";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { NavigationItemDraft } from "../settings-utils";

export function NavigationSettingsTab({
  headerTopLevelNav,
  footerTopLevelNav,
  navigationDraft,
  fieldErrors,
  getChildNav,
  setNavigationDraft,
  onMoveNavigationItem,
}: {
  headerTopLevelNav: readonly NavigationItemDraft[];
  footerTopLevelNav: readonly NavigationItemDraft[];
  navigationDraft: readonly NavigationItemDraft[];
  fieldErrors: Record<string, string>;
  getChildNav: (parentId: string) => NavigationItemDraft[];
  setNavigationDraft: Dispatch<SetStateAction<NavigationItemDraft[]>>;
  onMoveNavigationItem: (id: string, direction: -1 | 1) => void;
}) {
  return (
    <div className="flex flex-col gap-6">
      <FormSection
        title="Header Navigation"
        description="Edit menu labels, approved paths, visibility, and display order within each level. The Our Businesses dropdown hierarchy is preserved."
      >
        <div className="flex flex-col gap-4 md:col-span-2">
          {headerTopLevelNav.map((item, idx) => {
            const children = getChildNav(item.id);
            const originalIndex = navigationDraft.findIndex(
              (row) => row.id === item.id,
            );
            const labelError =
              fieldErrors[`navigation.items.${originalIndex}.label`];
            const hrefError =
              fieldErrors[`navigation.items.${originalIndex}.href`];

            return (
              <div
                key={item.id}
                className="flex flex-col gap-3 rounded-card border border-subtle bg-cream/40 p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex h-7 w-7 items-center justify-center rounded-button bg-forest text-xs font-semibold text-cream tabular-nums">
                      {item.display_order}
                    </span>
                    <span className="text-supporting font-semibold text-forest">
                      {item.label}
                    </span>
                    {item.is_pending_route ? (
                      <span className="rounded-full bg-warning-surface px-2 py-0.5 text-xs font-medium text-warning">
                        Pending Route
                      </span>
                    ) : null}
                    {!item.is_visible ? (
                      <span className="rounded-full bg-muted px-2 py-0.5 text-xs font-medium text-text-secondary">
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
                      onClick={() => onMoveNavigationItem(item.id, -1)}
                      className="h-9 w-9"
                    >
                      <ArrowUp className="h-4 w-4" aria-hidden="true" />
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      aria-label={`Move ${item.label} down`}
                      disabled={idx === headerTopLevelNav.length - 1}
                      onClick={() => onMoveNavigationItem(item.id, 1)}
                      className="h-9 w-9"
                    >
                      <ArrowDown className="h-4 w-4" aria-hidden="true" />
                    </Button>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <FormField
                    id={`nav-label-${item.id}`}
                    label="Label"
                    required
                    error={labelError}
                  >
                    <Input
                      id={`nav-label-${item.id}`}
                      value={item.label}
                      onChange={(e) => {
                        const val = e.target.value;
                        setNavigationDraft((prev) =>
                          prev.map((row) =>
                            row.id === item.id ? { ...row, label: val } : row,
                          ),
                        );
                      }}
                      aria-invalid={Boolean(labelError)}
                    />
                  </FormField>

                  <FormField
                    id={`nav-href-${item.id}`}
                    label="Link Path / URL"
                    required
                    error={hrefError}
                  >
                    <Input
                      id={`nav-href-${item.id}`}
                      value={item.href}
                      onChange={(e) => {
                        const val = e.target.value;
                        setNavigationDraft((prev) =>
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
                        setNavigationDraft((prev) =>
                          prev.map((row) =>
                            row.id === item.id
                              ? { ...row, is_visible: checked }
                              : row,
                          ),
                        );
                      }}
                      className="h-4 w-4 rounded accent-forest"
                    />
                    <span>Visible</span>
                  </label>

                  <label className="inline-flex min-h-10 cursor-pointer items-center gap-2 text-supporting text-forest">
                    <input
                      type="checkbox"
                      checked={item.is_pending_route}
                      onChange={(e) => {
                        const checked = e.target.checked;
                        setNavigationDraft((prev) =>
                          prev.map((row) =>
                            row.id === item.id
                              ? { ...row, is_pending_route: checked }
                              : row,
                          ),
                        );
                      }}
                      className="h-4 w-4 rounded accent-forest"
                    />
                    <span>Pending Route</span>
                  </label>

                  <label className="inline-flex min-h-10 cursor-pointer items-center gap-2 text-supporting text-forest">
                    <input
                      type="checkbox"
                      checked={item.is_external}
                      onChange={(e) => {
                        const checked = e.target.checked;
                        setNavigationDraft((prev) =>
                          prev.map((row) =>
                            row.id === item.id
                              ? { ...row, is_external: checked }
                              : row,
                          ),
                        );
                      }}
                      className="h-4 w-4 rounded accent-forest"
                    />
                    <span>External URL</span>
                  </label>
                </div>

                {children.length > 0 ? (
                  <div className="mt-2 space-y-3 border-l-2 border-forest/25 pl-4">
                    <p className="text-xs font-medium tracking-wider text-text-secondary uppercase">
                      Dropdown Items under {item.label}
                    </p>
                    {children.map((child, childIdx) => {
                      const childOrigIdx = navigationDraft.findIndex(
                        (row) => row.id === child.id,
                      );
                      const childLabelError =
                        fieldErrors[`navigation.items.${childOrigIdx}.label`];
                      const childHrefError =
                        fieldErrors[`navigation.items.${childOrigIdx}.href`];

                      return (
                        <div
                          key={child.id}
                          className="flex flex-col gap-3 rounded-card border border-subtle bg-surface-white p-3.5"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <span className="inline-flex h-6 w-6 items-center justify-center rounded-button bg-cream text-xs font-semibold text-forest tabular-nums">
                                {child.display_order}
                              </span>
                              <span className="text-supporting font-medium text-forest">
                                {child.label}
                              </span>
                            </div>
                            <div className="flex items-center gap-1.5">
                              <Button
                                type="button"
                                variant="outline"
                                size="icon"
                                aria-label={`Move ${child.label} up`}
                                disabled={childIdx === 0}
                                onClick={() =>
                                  onMoveNavigationItem(child.id, -1)
                                }
                                className="h-8 w-8"
                              >
                                <ArrowUp
                                  className="h-3.5 w-3.5"
                                  aria-hidden="true"
                                />
                              </Button>
                              <Button
                                type="button"
                                variant="outline"
                                size="icon"
                                aria-label={`Move ${child.label} down`}
                                disabled={childIdx === children.length - 1}
                                onClick={() =>
                                  onMoveNavigationItem(child.id, 1)
                                }
                                className="h-8 w-8"
                              >
                                <ArrowDown
                                  className="h-3.5 w-3.5"
                                  aria-hidden="true"
                                />
                              </Button>
                            </div>
                          </div>

                          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                            <FormField
                              id={`nav-label-${child.id}`}
                              label="Label"
                              required
                              error={childLabelError}
                            >
                              <Input
                                id={`nav-label-${child.id}`}
                                value={child.label}
                                onChange={(e) => {
                                  const val = e.target.value;
                                  setNavigationDraft((prev) =>
                                    prev.map((row) =>
                                      row.id === child.id
                                        ? { ...row, label: val }
                                        : row,
                                    ),
                                  );
                                }}
                                aria-invalid={Boolean(childLabelError)}
                              />
                            </FormField>

                            <FormField
                              id={`nav-href-${child.id}`}
                              label="Link Path / URL"
                              required
                              error={childHrefError}
                            >
                              <Input
                                id={`nav-href-${child.id}`}
                                value={child.href}
                                onChange={(e) => {
                                  const val = e.target.value;
                                  setNavigationDraft((prev) =>
                                    prev.map((row) =>
                                      row.id === child.id
                                        ? { ...row, href: val }
                                        : row,
                                    ),
                                  );
                                }}
                                aria-invalid={Boolean(childHrefError)}
                              />
                            </FormField>

                            <FormField
                              id={`nav-desc-${child.id}`}
                              label="Dropdown Description"
                              className="md:col-span-2"
                            >
                              <Input
                                id={`nav-desc-${child.id}`}
                                value={child.description}
                                onChange={(e) => {
                                  const val = e.target.value;
                                  setNavigationDraft((prev) =>
                                    prev.map((row) =>
                                      row.id === child.id
                                        ? { ...row, description: val }
                                        : row,
                                    ),
                                  );
                                }}
                              />
                            </FormField>
                          </div>

                          <label className="inline-flex min-h-9 cursor-pointer items-center gap-2 text-supporting text-forest">
                            <input
                              type="checkbox"
                              checked={child.is_visible}
                              onChange={(e) => {
                                const checked = e.target.checked;
                                setNavigationDraft((prev) =>
                                  prev.map((row) =>
                                    row.id === child.id
                                      ? { ...row, is_visible: checked }
                                      : row,
                                  ),
                                );
                              }}
                              className="h-4 w-4 rounded accent-forest"
                            />
                            <span>Visible in dropdown</span>
                          </label>
                        </div>
                      );
                    })}
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>
      </FormSection>

      <FormSection
        title="Footer Navigation"
        description="No dedicated footer navigation rows are currently seeded; the public footer shares the primary header navigation."
      >
        {footerTopLevelNav.length === 0 ? (
          <p className="text-supporting text-text-secondary md:col-span-2">
            No footer-specific rows exist in `navigation_items`. Header labels
            and visibility above govern the primary shared menu.
          </p>
        ) : (
          <div className="flex flex-col gap-3 md:col-span-2">
            {footerTopLevelNav.map((item) => (
              <div
                key={item.id}
                className="rounded-card border border-subtle bg-cream/40 p-4 text-supporting text-forest"
              >
                {item.label} — {item.href}
              </div>
            ))}
          </div>
        )}
      </FormSection>
    </div>
  );
}
