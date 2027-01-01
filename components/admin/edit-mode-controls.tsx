"use client";

import { Loader2, Pencil, Save, X } from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils/cn";

export interface EditModeActionsProps {
  isEditing: boolean;
  isDirty: boolean;
  isSaving?: boolean;
  saveDisabled?: boolean;
  editLabel?: string;
  cancelLabel?: string;
  saveLabel?: string;
  savingLabel?: string;
  onEdit: () => void;
  onCancel: () => void;
  onSave?: () => void;
  saveButtonType?: "button" | "submit";
  className?: string;
}

/**
 * Standardized CMS Edit Mode toolbar controls.
 * - Default (view mode): shows a single Edit button.
 * - Edit mode: shows Cancel and Save buttons. Save is disabled until edits exist.
 */
export function EditModeActions({
  isEditing,
  isDirty,
  isSaving = false,
  saveDisabled,
  editLabel = "Edit",
  cancelLabel = "Cancel",
  saveLabel = "Save",
  savingLabel = "Saving...",
  onEdit,
  onCancel,
  onSave,
  saveButtonType = "button",
  className,
}: EditModeActionsProps) {
  if (!isEditing) {
    return (
      <div
        className={cn(
          "flex shrink-0 flex-wrap items-center gap-2.5",
          className,
        )}
      >
        <Button
          type="button"
          variant="forest"
          size="sm"
          leadingIcon={<Pencil className="h-4 w-4" />}
          onClick={onEdit}
        >
          {editLabel}
        </Button>
      </div>
    );
  }

  const isSaveDisabled = saveDisabled ?? (!isDirty || isSaving);

  return (
    <div
      className={cn("flex shrink-0 flex-wrap items-center gap-2.5", className)}
    >
      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled={isSaving}
        leadingIcon={<X className="h-4 w-4" />}
        onClick={onCancel}
      >
        {cancelLabel}
      </Button>
      <Button
        type={saveButtonType}
        variant="coral"
        size="sm"
        disabled={isSaveDisabled}
        aria-busy={isSaving || undefined}
        leadingIcon={
          isSaving ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Save className="h-4 w-4" />
          )
        }
        onClick={saveButtonType === "button" ? onSave : undefined}
      >
        {isSaving ? savingLabel : saveLabel}
      </Button>
    </div>
  );
}

export interface EditModeFieldsetProps {
  isEditing: boolean;
  children: ReactNode;
  className?: string;
}

/**
 * Wraps CMS form sections in a semantic fieldset that cleanly locks all
 * descendant inputs, textareas, selects, and buttons when not in edit mode.
 */
export function EditModeFieldset({
  isEditing,
  children,
  className,
}: EditModeFieldsetProps) {
  return (
    <fieldset
      disabled={!isEditing}
      data-edit-mode={isEditing ? "edit" : "view"}
      className={cn("m-0 min-w-0 border-0 p-0", className)}
    >
      {children}
    </fieldset>
  );
}
