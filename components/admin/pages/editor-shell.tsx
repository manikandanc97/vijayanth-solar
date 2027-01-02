"use client";

import { AlertTriangle, EyeOff, type LucideIcon } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  AdminPageHeader,
  ConfirmDialog,
  EditModeActions,
  EditModeFieldset,
  StatusBadge,
} from "@/components/admin";
import { sectionNavDotClass } from "@/components/admin/pages/section-editors/shared-fields";
import { cn } from "@/lib/utils/cn";
import type { PageRow } from "@/services/admin-pages.service";

export interface EditorNavItem {
  id: string;
  label: string;
  subtitle: string;
  icon: LucideIcon;
  isVisible?: boolean;
  isDirty?: boolean;
}

export interface SectionedEditorShellProps {
  breadcrumbs: ReadonlyArray<{ label: string; href?: string }>;
  title: string;
  description: string;
  headerActions?: ReactNode;
  navAriaLabel: string;
  navItems: readonly EditorNavItem[];
  activeKey: string;
  activeTitle: string;
  activeSubtitle: string;
  activeStatus: PageRow["status"];
  activeDirty: boolean;
  isSaving: boolean;
  saveError: string | null;
  pendingSwitchKey: string | null;
  onSelectKey: (key: string) => void;
  onDiscard: () => void;
  onSave: () => void;
  onCancelSwitch: () => void;
  onConfirmSwitch: () => void;
  saveDisabled?: boolean;
  saveLabel?: string;
  hideActionBar?: boolean;
  children: ReactNode;
}

/**
 * Reusable two-column CMS editor layout with sticky section switcher,
 * unsaved-changes indicator, Save/Discard bar, and switch confirmation dialog.
 */
export function SectionedEditorShell({
  breadcrumbs,
  title,
  description,
  headerActions,
  navAriaLabel,
  navItems,
  activeKey,
  activeTitle,
  activeSubtitle,
  activeStatus,
  activeDirty,
  isSaving,
  saveError,
  pendingSwitchKey,
  onSelectKey,
  onDiscard,
  onSave,
  onCancelSwitch,
  onConfirmSwitch,
  saveDisabled,
  saveLabel = "Save Changes",
  hideActionBar = false,
  children,
}: SectionedEditorShellProps) {
  const [isEditing, setIsEditing] = useState(false);
  const prevActiveKeyRef = useRef(activeKey);
  const wasSavingRef = useRef(false);

  useEffect(() => {
    if (prevActiveKeyRef.current !== activeKey) {
      prevActiveKeyRef.current = activeKey;
      setIsEditing(false);
    }
  }, [activeKey]);

  useEffect(() => {
    if (wasSavingRef.current && !isSaving && !activeDirty && !saveError) {
      setIsEditing(false);
    }
    wasSavingRef.current = isSaving;
  }, [isSaving, activeDirty, saveError]);

  const handleCancel = () => {
    onDiscard();
    setIsEditing(false);
  };

  return (
    <div className="flex flex-col gap-6">
      <AdminPageHeader
        breadcrumbs={[...breadcrumbs]}
        title={title}
        description={description}
        actions={headerActions}
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <aside
          aria-label={navAriaLabel}
          className="lg:sticky lg:top-22 lg:col-span-3 lg:self-start"
        >
          <div className="flex flex-col rounded-card border border-subtle bg-surface-white p-3 lg:max-h-admin-section-nav lg:pr-1.5">
            <p className="shrink-0 px-3 pt-1 pb-2 text-xs font-semibold tracking-wider text-text-secondary uppercase">
              Sections ({navItems.length})
            </p>
            <nav
              aria-label={navAriaLabel}
              className="admin-light-scroll flex gap-1.5 overflow-x-auto pb-1 lg:min-h-0 lg:flex-col lg:overflow-x-hidden lg:overflow-y-auto lg:pr-2 lg:pb-1"
            >
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = item.id === activeKey;
                const isVisible = item.isVisible ?? true;
                const dirty = Boolean(item.isDirty);

                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-current={isActive ? "true" : undefined}
                    onClick={() => onSelectKey(item.id)}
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

        <div className="min-w-0 space-y-5 lg:col-span-9">
          <div className="flex flex-col gap-4 rounded-card border border-subtle bg-surface-white p-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-2.5">
                <h2 className="text-feature-title font-display font-semibold text-forest">
                  {activeTitle}
                </h2>
                {activeDirty ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-warning-surface px-2.5 py-0.5 text-xs font-medium text-warning">
                    <AlertTriangle className="h-3 w-3" aria-hidden="true" />
                    Unsaved changes
                  </span>
                ) : null}
                <StatusBadge status={activeStatus} />
              </div>
              <p className="text-supporting text-text-secondary">
                {activeSubtitle}
              </p>
            </div>

            {!hideActionBar ? (
              <EditModeActions
                isEditing={isEditing}
                isDirty={activeDirty}
                isSaving={isSaving}
                saveDisabled={saveDisabled}
                saveLabel={saveLabel}
                onEdit={() => setIsEditing(true)}
                onCancel={handleCancel}
                onSave={onSave}
              />
            ) : null}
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

          <EditModeFieldset isEditing={hideActionBar ? true : isEditing}>
            {children}
          </EditModeFieldset>
        </div>
      </div>

      <ConfirmDialog
        open={pendingSwitchKey !== null}
        onOpenChange={(open) => {
          if (!open) onCancelSwitch();
        }}
        title="Unsaved changes"
        description="You have unsaved edits in the current section. Switching sections will discard those changes."
        confirmLabel="Discard & Switch"
        cancelLabel="Stay Here"
        variant="danger"
        onConfirm={onConfirmSwitch}
      />
    </div>
  );
}
