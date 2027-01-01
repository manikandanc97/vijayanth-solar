"use client";

import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Eye,
  EyeOff,
  Globe,
  Image as ImageIcon,
  Menu,
  Phone,
  RotateCcw,
  Save,
  Search,
  Share2,
  ShieldAlert,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AdminPageHeader,
  EditModeActions,
  EditModeFieldset,
  FormField,
  FormSection,
  useAdminToast,
} from "@/components/admin";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils/cn";
import {
  navigationItemsUpdateSchema,
  siteSettingsUpdateSchema,
  socialLinksUpdateSchema,
  type NavigationItemsUpdateInput,
  type SocialLinksUpdateInput,
} from "@/lib/validations/settings";
import type {
  AdminSettingsPayload,
  NavigationItemRow,
  SiteSettingsRow,
  SocialLinkRow,
} from "@/services/admin-settings.service";
import { MediaAssetPicker } from "./media-asset-picker";
import { SafeMapPreview } from "./safe-map-preview";

type SettingsTabId =
  "general" | "branding" | "contact" | "social" | "navigation" | "seo";

const SETTINGS_TABS: ReadonlyArray<{
  id: SettingsTabId;
  label: string;
  icon: typeof Globe;
}> = [
  { id: "general", label: "General", icon: Globe },
  { id: "branding", label: "Branding", icon: ImageIcon },
  { id: "contact", label: "Contact", icon: Phone },
  { id: "social", label: "Social Links", icon: Share2 },
  { id: "navigation", label: "Navigation", icon: Menu },
  { id: "seo", label: "SEO", icon: Search },
];

interface SettingsFormState {
  company_name: string;
  brand_subtitle: string;
  tagline: string;
  description: string;
  logo_media_id: string | null;
  logo_dark_media_id: string | null;
  default_og_media_id: string | null;
  phone: string;
  email: string;
  whatsapp_number: string;
  address: string;
  working_hours: string;
  map_title: string;
  map_description: string;
  map_status_label: string;
  map_directions_url: string;
  map_latitude: string;
  map_longitude: string;
  default_seo_title: string;
  default_seo_description: string;
  is_verified: boolean;
}

interface SocialLinkDraft {
  id: string;
  platform: SocialLinkRow["platform"];
  label: string;
  href: string;
  is_verified: boolean;
  is_visible: boolean;
  display_order: number;
}

interface NavigationItemDraft {
  id: string;
  location: NavigationItemRow["location"];
  parent_id: string | null;
  icon_name: string | null;
  label: string;
  href: string;
  description: string;
  is_external: boolean;
  is_pending_route: boolean;
  is_visible: boolean;
  display_order: number;
}

function toSettingsForm(row: SiteSettingsRow): SettingsFormState {
  return {
    company_name: row.company_name ?? "",
    brand_subtitle: row.brand_subtitle ?? "",
    tagline: row.tagline ?? "",
    description: row.description ?? "",
    logo_media_id: row.logo_media_id,
    logo_dark_media_id: row.logo_dark_media_id,
    default_og_media_id: row.default_og_media_id,
    phone: row.phone ?? "",
    email: row.email ?? "",
    whatsapp_number: row.whatsapp_number ?? "",
    address: row.address ?? "",
    working_hours: row.working_hours ?? "",
    map_title: row.map_title ?? "",
    map_description: row.map_description ?? "",
    map_status_label: row.map_status_label ?? "",
    map_directions_url: row.map_directions_url ?? "",
    map_latitude:
      row.map_latitude === null || row.map_latitude === undefined
        ? ""
        : String(row.map_latitude),
    map_longitude:
      row.map_longitude === null || row.map_longitude === undefined
        ? ""
        : String(row.map_longitude),
    default_seo_title: row.default_seo_title ?? "",
    default_seo_description: row.default_seo_description ?? "",
    is_verified: Boolean(row.is_verified),
  };
}

function toSocialDrafts(rows: readonly SocialLinkRow[]): SocialLinkDraft[] {
  return rows.map((row) => ({
    id: row.id,
    platform: row.platform,
    label: row.label,
    href: row.href ?? "",
    is_verified: row.is_verified,
    is_visible: row.is_visible,
    display_order: row.display_order,
  }));
}

function toNavigationDrafts(
  rows: readonly NavigationItemRow[],
): NavigationItemDraft[] {
  return rows.map((row) => ({
    id: row.id,
    location: row.location,
    parent_id: row.parent_id,
    icon_name: row.icon_name,
    label: row.label,
    href: row.href,
    description: row.description ?? "",
    is_external: row.is_external,
    is_pending_route: row.is_pending_route,
    is_visible: row.is_visible,
    display_order: row.display_order,
  }));
}

function extractApiError(
  payload: unknown,
  fallback: string,
): {
  message: string;
  fieldErrors: Record<string, string>;
} {
  const result: Record<string, string> = {};
  if (
    payload &&
    typeof payload === "object" &&
    "error" in payload &&
    payload.error &&
    typeof payload.error === "object"
  ) {
    const errObj = payload.error as {
      message?: string;
      fieldErrors?: Record<string, string[]>;
    };
    if (errObj.fieldErrors && typeof errObj.fieldErrors === "object") {
      for (const [key, messages] of Object.entries(errObj.fieldErrors)) {
        if (Array.isArray(messages) && messages[0]) {
          result[key] = messages[0];
        }
      }
    }
    return {
      message: errObj.message || fallback,
      fieldErrors: result,
    };
  }
  return { message: fallback, fieldErrors: result };
}

function formatPlatformLabel(platform: SocialLinkRow["platform"]): string {
  switch (platform) {
    case "whatsapp":
      return "WhatsApp";
    case "facebook":
      return "Facebook";
    case "instagram":
      return "Instagram";
    case "linkedin":
      return "LinkedIn";
  }
}

function parseCoordinateForPreview(value: string): number | null {
  const trimmed = value.trim();
  if (!trimmed) return null;
  const parsed = Number(trimmed);
  return Number.isFinite(parsed) ? parsed : null;
}

export interface AdminSettingsViewProps {
  initialData: AdminSettingsPayload;
}

export function AdminSettingsView({ initialData }: AdminSettingsViewProps) {
  const { toast } = useAdminToast();
  const [activeTab, setActiveTab] = useState<SettingsTabId>("general");

  const [savedSettings, setSavedSettings] = useState<SettingsFormState>(() =>
    toSettingsForm(initialData.settings),
  );
  const [settingsDraft, setSettingsDraft] = useState<SettingsFormState>(() =>
    toSettingsForm(initialData.settings),
  );

  const [savedSocial, setSavedSocial] = useState<SocialLinkDraft[]>(() =>
    toSocialDrafts(initialData.socialLinks),
  );
  const [socialDraft, setSocialDraft] = useState<SocialLinkDraft[]>(() =>
    toSocialDrafts(initialData.socialLinks),
  );

  const [savedNavigation, setSavedNavigation] = useState<NavigationItemDraft[]>(
    () => toNavigationDrafts(initialData.navigationItems),
  );
  const [navigationDraft, setNavigationDraft] = useState<NavigationItemDraft[]>(
    () => toNavigationDrafts(initialData.navigationItems),
  );

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const mediaAssets = initialData.mediaAssets;

  const dirtyFlags = useMemo(() => {
    const generalDirty =
      settingsDraft.company_name !== savedSettings.company_name ||
      settingsDraft.brand_subtitle !== savedSettings.brand_subtitle ||
      settingsDraft.tagline !== savedSettings.tagline ||
      settingsDraft.description !== savedSettings.description ||
      settingsDraft.is_verified !== savedSettings.is_verified;

    const brandingDirty =
      settingsDraft.logo_media_id !== savedSettings.logo_media_id ||
      settingsDraft.logo_dark_media_id !== savedSettings.logo_dark_media_id;

    const contactDirty =
      settingsDraft.phone !== savedSettings.phone ||
      settingsDraft.email !== savedSettings.email ||
      settingsDraft.whatsapp_number !== savedSettings.whatsapp_number ||
      settingsDraft.address !== savedSettings.address ||
      settingsDraft.working_hours !== savedSettings.working_hours ||
      settingsDraft.map_title !== savedSettings.map_title ||
      settingsDraft.map_description !== savedSettings.map_description ||
      settingsDraft.map_status_label !== savedSettings.map_status_label ||
      settingsDraft.map_directions_url !== savedSettings.map_directions_url ||
      settingsDraft.map_latitude !== savedSettings.map_latitude ||
      settingsDraft.map_longitude !== savedSettings.map_longitude;

    const seoDirty =
      settingsDraft.default_seo_title !== savedSettings.default_seo_title ||
      settingsDraft.default_seo_description !==
        savedSettings.default_seo_description ||
      settingsDraft.default_og_media_id !== savedSettings.default_og_media_id;

    const socialDirty =
      JSON.stringify(socialDraft) !== JSON.stringify(savedSocial);
    const navigationDirty =
      JSON.stringify(navigationDraft) !== JSON.stringify(savedNavigation);

    return {
      general: generalDirty,
      branding: brandingDirty,
      contact: contactDirty,
      social: socialDirty,
      navigation: navigationDirty,
      seo: seoDirty,
      settingsAny: generalDirty || brandingDirty || contactDirty || seoDirty,
      any:
        generalDirty ||
        brandingDirty ||
        contactDirty ||
        socialDirty ||
        navigationDirty ||
        seoDirty,
    };
  }, [
    settingsDraft,
    savedSettings,
    socialDraft,
    savedSocial,
    navigationDraft,
    savedNavigation,
  ]);

  useEffect(() => {
    if (!dirtyFlags.any) return;
    function handleBeforeUnload(event: BeforeUnloadEvent) {
      event.preventDefault();
    }
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [dirtyFlags.any]);

  const updateSettingsField = useCallback(
    <K extends keyof SettingsFormState>(
      key: K,
      value: SettingsFormState[K],
    ) => {
      setSettingsDraft((prev) => ({ ...prev, [key]: value }));
      setFieldErrors((prev) => {
        if (!prev[key]) return prev;
        const next = { ...prev };
        delete next[key];
        return next;
      });
      setFormError(null);
    },
    [],
  );

  const handleDiscard = useCallback(() => {
    setSettingsDraft(savedSettings);
    setSocialDraft(savedSocial);
    setNavigationDraft(savedNavigation);
    setFieldErrors({});
    setFormError(null);
    toast({
      title: "Changes discarded",
      description: "Reverted to the last saved database values.",
      variant: "info",
    });
  }, [savedSettings, savedSocial, savedNavigation, toast]);

  const moveSocialItem = useCallback((id: string, direction: -1 | 1) => {
    setSocialDraft((prev) => {
      const sorted = [...prev].sort(
        (a, b) => a.display_order - b.display_order,
      );
      const index = sorted.findIndex((item) => item.id === id);
      const targetIndex = index + direction;
      if (index < 0 || targetIndex < 0 || targetIndex >= sorted.length) {
        return prev;
      }
      const next = [...sorted];
      const [moved] = next.splice(index, 1);
      next.splice(targetIndex, 0, moved);
      return next.map((item, idx) => ({ ...item, display_order: idx + 1 }));
    });
  }, []);

  const moveNavigationItem = useCallback((id: string, direction: -1 | 1) => {
    setNavigationDraft((prev) => {
      const target = prev.find((item) => item.id === id);
      if (!target) return prev;

      const siblings = prev
        .filter(
          (item) =>
            item.location === target.location &&
            item.parent_id === target.parent_id,
        )
        .sort((a, b) => a.display_order - b.display_order);

      const index = siblings.findIndex((item) => item.id === id);
      const targetIndex = index + direction;
      if (index < 0 || targetIndex < 0 || targetIndex >= siblings.length) {
        return prev;
      }

      const reordered = [...siblings];
      const [moved] = reordered.splice(index, 1);
      reordered.splice(targetIndex, 0, moved);

      const orderMap = new Map(
        reordered.map((item, idx) => [item.id, idx + 1]),
      );

      return prev.map((item) =>
        orderMap.has(item.id)
          ? { ...item, display_order: orderMap.get(item.id)! }
          : item,
      );
    });
  }, []);

  const handleSave = useCallback(async () => {
    if (!dirtyFlags.any) return;

    setIsSaving(true);
    setFormError(null);
    setFieldErrors({});

    const nextFieldErrors: Record<string, string> = {};
    let settingsPayload: Record<string, unknown> | null = null;
    let socialPayload: SocialLinksUpdateInput | null = null;
    let navigationPayload: NavigationItemsUpdateInput | null = null;

    // 1. Validate changed sections client-side before sending any requests
    if (dirtyFlags.settingsAny) {
      const candidate: Record<string, unknown> = {};
      for (const key of Object.keys(settingsDraft) as Array<
        keyof SettingsFormState
      >) {
        if (settingsDraft[key] !== savedSettings[key]) {
          candidate[key] = settingsDraft[key];
        }
      }

      const parsed = siteSettingsUpdateSchema.safeParse(candidate);
      if (!parsed.success) {
        for (const issue of parsed.error.issues) {
          const field = issue.path.join(".") || "_settings";
          if (!nextFieldErrors[field]) {
            nextFieldErrors[field] = issue.message;
          }
        }
      } else {
        settingsPayload = parsed.data;
      }
    }

    if (dirtyFlags.social) {
      const candidate = {
        items: socialDraft.map((item) => ({
          id: item.id,
          label: item.label,
          href: item.href,
          is_verified: item.is_verified,
          is_visible: item.is_visible,
          display_order: item.display_order,
        })),
      };
      const parsed = socialLinksUpdateSchema.safeParse(candidate);
      if (!parsed.success) {
        for (const issue of parsed.error.issues) {
          const field = `social.${issue.path.join(".")}`;
          if (!nextFieldErrors[field]) {
            nextFieldErrors[field] = issue.message;
          }
        }
      } else {
        socialPayload = parsed.data;
      }
    }

    if (dirtyFlags.navigation) {
      const candidate = {
        items: navigationDraft.map((item) => ({
          id: item.id,
          label: item.label,
          href: item.href,
          description: item.description,
          is_external: item.is_external,
          is_pending_route: item.is_pending_route,
          is_visible: item.is_visible,
          display_order: item.display_order,
        })),
      };
      const parsed = navigationItemsUpdateSchema.safeParse(candidate);
      if (!parsed.success) {
        for (const issue of parsed.error.issues) {
          const field = `navigation.${issue.path.join(".")}`;
          if (!nextFieldErrors[field]) {
            nextFieldErrors[field] = issue.message;
          }
        }
      } else {
        navigationPayload = parsed.data;
      }
    }

    if (Object.keys(nextFieldErrors).length > 0) {
      setFieldErrors(nextFieldErrors);
      setFormError(
        "Please fix the highlighted validation errors before saving.",
      );
      setIsSaving(false);
      toast({
        title: "Validation failed",
        description: "Review the highlighted fields and try again.",
        variant: "error",
      });
      return;
    }

    const savedSections: string[] = [];

    try {
      if (settingsPayload) {
        const res = await fetch("/api/admin/settings", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          cache: "no-store",
          body: JSON.stringify(settingsPayload),
        });
        const body = (await res.json().catch(() => null)) as
          | { ok: true; data: SiteSettingsRow }
          | { ok: false; error?: unknown }
          | null;

        if (!res.ok || !body || !body.ok) {
          const parsedErr = extractApiError(
            body,
            "Failed to save site settings.",
          );
          setFieldErrors(parsedErr.fieldErrors);
          throw new Error(parsedErr.message);
        }

        const nextForm = toSettingsForm(body.data);
        setSavedSettings(nextForm);
        setSettingsDraft(nextForm);
        savedSections.push("site settings");
      }

      if (socialPayload) {
        const res = await fetch("/api/admin/social-links", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          cache: "no-store",
          body: JSON.stringify(socialPayload),
        });
        const body = (await res.json().catch(() => null)) as
          | { ok: true; data: SocialLinkRow[] }
          | { ok: false; error?: unknown }
          | null;

        if (!res.ok || !body || !body.ok) {
          const parsedErr = extractApiError(
            body,
            "Failed to save social links.",
          );
          const prefixed: Record<string, string> = {};
          for (const [k, v] of Object.entries(parsedErr.fieldErrors)) {
            prefixed[`social.${k}`] = v;
          }
          setFieldErrors(prefixed);
          throw new Error(parsedErr.message);
        }

        const nextSocial = toSocialDrafts(body.data);
        setSavedSocial(nextSocial);
        setSocialDraft(nextSocial);
        savedSections.push("social links");
      }

      if (navigationPayload) {
        const res = await fetch("/api/admin/navigation", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          cache: "no-store",
          body: JSON.stringify(navigationPayload),
        });
        const body = (await res.json().catch(() => null)) as
          | { ok: true; data: NavigationItemRow[] }
          | { ok: false; error?: unknown }
          | null;

        if (!res.ok || !body || !body.ok) {
          const parsedErr = extractApiError(
            body,
            "Failed to save navigation items.",
          );
          const prefixed: Record<string, string> = {};
          for (const [k, v] of Object.entries(parsedErr.fieldErrors)) {
            prefixed[`navigation.${k}`] = v;
          }
          setFieldErrors(prefixed);
          throw new Error(parsedErr.message);
        }

        const nextNav = toNavigationDrafts(body.data);
        setSavedNavigation(nextNav);
        setNavigationDraft(nextNav);
        savedSections.push("navigation");
      }

      toast({
        title: "Settings saved",
        description: `Successfully persisted ${savedSections.join(", ")} to the database.`,
        variant: "success",
      });
      setIsEditing(false);
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Unable to save changes. Please try again.";
      const partialNote =
        savedSections.length > 0
          ? ` (${savedSections.join(", ")} saved earlier in this request.)`
          : "";
      setFormError(`${message}${partialNote}`);
      toast({
        title: "Save failed",
        description: `${message}${partialNote}`,
        variant: "error",
      });
    } finally {
      setIsSaving(false);
    }
  }, [
    dirtyFlags,
    settingsDraft,
    savedSettings,
    socialDraft,
    navigationDraft,
    toast,
  ]);

  const orderedSocial = useMemo(
    () => [...socialDraft].sort((a, b) => a.display_order - b.display_order),
    [socialDraft],
  );

  const headerTopLevelNav = useMemo(
    () =>
      navigationDraft
        .filter((item) => item.location === "header" && item.parent_id === null)
        .sort((a, b) => a.display_order - b.display_order),
    [navigationDraft],
  );

  const footerTopLevelNav = useMemo(
    () =>
      navigationDraft
        .filter((item) => item.location === "footer" && item.parent_id === null)
        .sort((a, b) => a.display_order - b.display_order),
    [navigationDraft],
  );

  const getChildNav = useCallback(
    (parentId: string) =>
      navigationDraft
        .filter((item) => item.parent_id === parentId)
        .sort((a, b) => a.display_order - b.display_order),
    [navigationDraft],
  );

  const previewLat = parseCoordinateForPreview(settingsDraft.map_latitude);
  const previewLng = parseCoordinateForPreview(settingsDraft.map_longitude);

  return (
    <div className="flex flex-col gap-6 pb-8">
      <AdminPageHeader
        breadcrumbs={[
          { label: "Dashboard", href: "/admin" },
          { label: "Site Settings" },
        ]}
        title="Global Site Settings"
        description="Manage company identity, brand assets, contact details, social links, navigation labels, and default SEO metadata."
        actions={
          <EditModeActions
            isEditing={isEditing}
            isDirty={dirtyFlags.any}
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
        }
      />

      {/* Verification status notice */}
      {!settingsDraft.is_verified ? (
        <div
          role="status"
          className="flex items-start gap-3 rounded-card border border-warning/30 bg-warning-surface p-4 text-warning"
        >
          <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
          <div className="space-y-0.5 text-supporting">
            <p className="font-semibold">Provisional company information</p>
            <p className="text-xs sm:text-supporting">
              These settings are marked unverified in the database. Verify all
              contact details, links, and brand copy before marking them
              verified.
            </p>
          </div>
        </div>
      ) : null}

      {/* Form error banner */}
      {formError ? (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-card border border-error/30 bg-error-surface p-4 text-error"
        >
          <AlertTriangle
            className="mt-0.5 h-5 w-5 shrink-0"
            aria-hidden="true"
          />
          <p className="text-supporting font-medium">{formError}</p>
        </div>
      ) : null}

      {/* Unsaved changes bar */}
      {dirtyFlags.any ? (
        <div
          role="status"
          aria-live="polite"
          className="flex flex-wrap items-center justify-between gap-3 rounded-card border border-forest/25 bg-surface-white px-4 py-3"
        >
          <div className="flex items-center gap-2 text-supporting font-medium text-forest">
            <span
              aria-hidden="true"
              className="h-2.5 w-2.5 rounded-full bg-coral"
            />
            <span>You have unsaved changes.</span>
          </div>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="link"
              size="sm"
              disabled={isSaving}
              leadingIcon={<RotateCcw className="h-4 w-4" />}
              onClick={handleDiscard}
            >
              Discard
            </Button>
            <Button
              type="button"
              variant="coral"
              size="sm"
              loading={isSaving}
              leadingIcon={<Save className="h-4 w-4" />}
              onClick={() => {
                void handleSave();
              }}
            >
              Save Changes
            </Button>
          </div>
        </div>
      ) : null}

      {/* Accessible tab bar */}
      <div className="overflow-x-auto pb-1">
        <div
          role="tablist"
          aria-label="Site settings sections"
          className="inline-flex min-w-full gap-1 rounded-card border border-subtle bg-surface-white p-1.5 sm:min-w-0"
        >
          {SETTINGS_TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            const isDirty = dirtyFlags[tab.id];
            return (
              <button
                key={tab.id}
                id={`tab-${tab.id}`}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-controls={`panel-${tab.id}`}
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  "inline-flex min-h-10 shrink-0 items-center gap-2 rounded-button px-3.5 text-supporting font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring",
                  isActive
                    ? "bg-forest text-cream"
                    : "text-text-secondary hover:bg-cream hover:text-forest",
                )}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{tab.label}</span>
                {isDirty ? (
                  <span
                    aria-label="Unsaved changes"
                    className={cn(
                      "h-2 w-2 rounded-full",
                      isActive ? "bg-coral" : "bg-coral-accessible",
                    )}
                  />
                ) : null}
              </button>
            );
          })}
        </div>
      </div>

      {/* Tab panels */}
      <EditModeFieldset isEditing={isEditing}>
        <div
          id="panel-general"
          role="tabpanel"
          aria-labelledby="tab-general"
          hidden={activeTab !== "general"}
        >
          <FormSection
            title="General Information"
            description="Core company identity stored in site_settings. Fields such as legal name and website URL are not present in the current database schema and remain configured in code."
          >
            <FormField
              id="company_name"
              label="Company Name"
              required
              error={fieldErrors.company_name}
            >
              <Input
                id="company_name"
                value={settingsDraft.company_name}
                onChange={(e) =>
                  updateSettingsField("company_name", e.target.value)
                }
                aria-invalid={Boolean(fieldErrors.company_name)}
                aria-describedby={
                  fieldErrors.company_name ? "company_name-error" : undefined
                }
              />
            </FormField>

            <FormField
              id="brand_subtitle"
              label="Brand Subtitle"
              hint="Short descriptor displayed alongside the brand name."
              error={fieldErrors.brand_subtitle}
            >
              <Input
                id="brand_subtitle"
                value={settingsDraft.brand_subtitle}
                onChange={(e) =>
                  updateSettingsField("brand_subtitle", e.target.value)
                }
                aria-invalid={Boolean(fieldErrors.brand_subtitle)}
              />
            </FormField>

            <FormField
              id="tagline"
              label="Tagline"
              error={fieldErrors.tagline}
              className="md:col-span-2"
            >
              <Input
                id="tagline"
                value={settingsDraft.tagline}
                onChange={(e) => updateSettingsField("tagline", e.target.value)}
                aria-invalid={Boolean(fieldErrors.tagline)}
              />
            </FormField>

            <FormField
              id="description"
              label="Company Description"
              error={fieldErrors.description}
              className="md:col-span-2"
            >
              <Textarea
                id="description"
                rows={4}
                value={settingsDraft.description}
                onChange={(e) =>
                  updateSettingsField("description", e.target.value)
                }
                aria-invalid={Boolean(fieldErrors.description)}
              />
            </FormField>

            <div className="flex items-start gap-3 rounded-card border border-subtle bg-cream/40 p-4 md:col-span-2">
              <input
                id="is_verified"
                type="checkbox"
                checked={settingsDraft.is_verified}
                onChange={(e) =>
                  updateSettingsField("is_verified", e.target.checked)
                }
                className="mt-1 h-4 w-4 rounded accent-forest"
              />
              <div className="space-y-1">
                <label
                  htmlFor="is_verified"
                  className="flex items-center gap-2 text-supporting font-semibold text-forest"
                >
                  <span>Mark site settings as verified</span>
                  {settingsDraft.is_verified ? (
                    <CheckCircle2
                      className="h-4 w-4 text-success"
                      aria-hidden="true"
                    />
                  ) : null}
                </label>
                <p className="text-xs text-text-secondary">
                  Enable only after company name, contact info, and legal copy
                  have been confirmed by Vidhyan Cosmic Powers.
                </p>
              </div>
            </div>
          </FormSection>
        </div>

        <div
          id="panel-branding"
          role="tabpanel"
          aria-labelledby="tab-branding"
          hidden={activeTab !== "branding"}
        >
          <FormSection
            title="Brand Logos"
            description="Select approved public raster logos from the existing media library. SVG uploads and media file management will be added in a later step."
          >
            <MediaAssetPicker
              id="logo_media_id"
              label="Primary Logo (Light Backgrounds)"
              description="Used on Cream or white headers and surfaces."
              value={settingsDraft.logo_media_id}
              assets={mediaAssets}
              previewSurface="light"
              previewAspect="logo"
              error={fieldErrors.logo_media_id}
              onChange={(nextId) =>
                updateSettingsField("logo_media_id", nextId)
              }
            />

            <MediaAssetPicker
              id="logo_dark_media_id"
              label="Dark-Background Logo"
              description="Used on Forest Green footers, sidebars, and dark hero headers."
              value={settingsDraft.logo_dark_media_id}
              assets={mediaAssets}
              previewSurface="dark"
              previewAspect="logo"
              error={fieldErrors.logo_dark_media_id}
              onChange={(nextId) =>
                updateSettingsField("logo_dark_media_id", nextId)
              }
            />
          </FormSection>
        </div>

        <div
          id="panel-contact"
          role="tabpanel"
          aria-labelledby="tab-contact"
          hidden={activeTab !== "contact"}
        >
          <div className="flex flex-col gap-6">
            <FormSection
              title="Contact Details"
              description="Leave unverified fields blank rather than entering placeholder contact information."
            >
              <FormField
                id="phone"
                label="Phone Number"
                error={fieldErrors.phone}
              >
                <Input
                  id="phone"
                  type="tel"
                  value={settingsDraft.phone}
                  onChange={(e) => updateSettingsField("phone", e.target.value)}
                  placeholder="+91 ..."
                  aria-invalid={Boolean(fieldErrors.phone)}
                />
              </FormField>

              <FormField
                id="email"
                label="Email Address"
                error={fieldErrors.email}
              >
                <Input
                  id="email"
                  type="email"
                  value={settingsDraft.email}
                  onChange={(e) => updateSettingsField("email", e.target.value)}
                  placeholder="info@example.com"
                  aria-invalid={Boolean(fieldErrors.email)}
                />
              </FormField>

              <FormField
                id="whatsapp_number"
                label="WhatsApp Number"
                hint="Include country code (e.g. +91...)."
                error={fieldErrors.whatsapp_number}
              >
                <Input
                  id="whatsapp_number"
                  type="tel"
                  value={settingsDraft.whatsapp_number}
                  onChange={(e) =>
                    updateSettingsField("whatsapp_number", e.target.value)
                  }
                  placeholder="Not yet verified"
                  aria-invalid={Boolean(fieldErrors.whatsapp_number)}
                />
              </FormField>

              <FormField
                id="working_hours"
                label="Working Hours"
                error={fieldErrors.working_hours}
              >
                <Input
                  id="working_hours"
                  value={settingsDraft.working_hours}
                  onChange={(e) =>
                    updateSettingsField("working_hours", e.target.value)
                  }
                  placeholder="e.g. Mon – Sat, 9:00 AM – 6:00 PM"
                  aria-invalid={Boolean(fieldErrors.working_hours)}
                />
              </FormField>

              <FormField
                id="address"
                label="Office Address"
                error={fieldErrors.address}
                className="md:col-span-2"
              >
                <Textarea
                  id="address"
                  rows={3}
                  value={settingsDraft.address}
                  onChange={(e) =>
                    updateSettingsField("address", e.target.value)
                  }
                  placeholder="Verified registered office address"
                  aria-invalid={Boolean(fieldErrors.address)}
                />
              </FormField>
            </FormSection>

            <FormSection
              title="Office Location & Map"
              description="Configure the contact page map metadata and directions link using supported Google Maps URLs."
            >
              <FormField
                id="map_title"
                label="Map Title"
                error={fieldErrors.map_title}
              >
                <Input
                  id="map_title"
                  value={settingsDraft.map_title}
                  onChange={(e) =>
                    updateSettingsField("map_title", e.target.value)
                  }
                  aria-invalid={Boolean(fieldErrors.map_title)}
                />
              </FormField>

              <FormField
                id="map_status_label"
                label="Map Location Label"
                error={fieldErrors.map_status_label}
              >
                <Input
                  id="map_status_label"
                  value={settingsDraft.map_status_label}
                  onChange={(e) =>
                    updateSettingsField("map_status_label", e.target.value)
                  }
                  aria-invalid={Boolean(fieldErrors.map_status_label)}
                />
              </FormField>

              <FormField
                id="map_description"
                label="Map Description"
                error={fieldErrors.map_description}
                className="md:col-span-2"
              >
                <Textarea
                  id="map_description"
                  rows={2}
                  value={settingsDraft.map_description}
                  onChange={(e) =>
                    updateSettingsField("map_description", e.target.value)
                  }
                  aria-invalid={Boolean(fieldErrors.map_description)}
                />
              </FormField>

              <FormField
                id="map_directions_url"
                label="Google Maps Directions URL"
                hint="Only supported Google Maps URLs (google.com/maps, maps.google.com, maps.app.goo.gl) are allowed."
                error={fieldErrors.map_directions_url}
                className="md:col-span-2"
              >
                <Input
                  id="map_directions_url"
                  type="url"
                  value={settingsDraft.map_directions_url}
                  onChange={(e) =>
                    updateSettingsField("map_directions_url", e.target.value)
                  }
                  placeholder="https://www.google.com/maps/search/?api=1&query=..."
                  aria-invalid={Boolean(fieldErrors.map_directions_url)}
                />
              </FormField>

              <FormField
                id="map_latitude"
                label="Latitude"
                hint="Optional (-90 to 90)"
                error={fieldErrors.map_latitude}
              >
                <Input
                  id="map_latitude"
                  inputMode="decimal"
                  value={settingsDraft.map_latitude}
                  onChange={(e) =>
                    updateSettingsField("map_latitude", e.target.value)
                  }
                  placeholder="e.g. 13.0827"
                  aria-invalid={Boolean(fieldErrors.map_latitude)}
                />
              </FormField>

              <FormField
                id="map_longitude"
                label="Longitude"
                hint="Optional (-180 to 180)"
                error={fieldErrors.map_longitude}
              >
                <Input
                  id="map_longitude"
                  inputMode="decimal"
                  value={settingsDraft.map_longitude}
                  onChange={(e) =>
                    updateSettingsField("map_longitude", e.target.value)
                  }
                  placeholder="e.g. 80.2707"
                  aria-invalid={Boolean(fieldErrors.map_longitude)}
                />
              </FormField>

              <SafeMapPreview
                title={settingsDraft.map_title || null}
                statusLabel={settingsDraft.map_status_label || null}
                directionsUrl={settingsDraft.map_directions_url || null}
                latitude={previewLat}
                longitude={previewLng}
              />
            </FormSection>
          </div>
        </div>

        <div
          id="panel-social"
          role="tabpanel"
          aria-labelledby="tab-social"
          hidden={activeTab !== "social"}
        >
          <FormSection
            title="Social Links"
            description="Manage existing social channels, URLs, verification flags, visibility, and display order. Keep unavailable or unverified links hidden before public rollout."
          >
            <div className="flex flex-col gap-4 md:col-span-2">
              {orderedSocial.map((item, idx) => {
                const originalIndex = socialDraft.findIndex(
                  (row) => row.id === item.id,
                );
                const labelError =
                  fieldErrors[`social.items.${originalIndex}.label`];
                const hrefError =
                  fieldErrors[`social.items.${originalIndex}.href`];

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
                          onClick={() => moveSocialItem(item.id, -1)}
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
                          onClick={() => moveSocialItem(item.id, 1)}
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
                                row.id === item.id
                                  ? { ...row, label: val }
                                  : row,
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
                                row.id === item.id
                                  ? { ...row, href: val }
                                  : row,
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
        </div>

        <div
          id="panel-navigation"
          role="tabpanel"
          aria-labelledby="tab-navigation"
          hidden={activeTab !== "navigation"}
        >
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
                            onClick={() => moveNavigationItem(item.id, -1)}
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
                            onClick={() => moveNavigationItem(item.id, 1)}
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
                                  row.id === item.id
                                    ? { ...row, label: val }
                                    : row,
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
                                  row.id === item.id
                                    ? { ...row, href: val }
                                    : row,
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

                      {/* Nested dropdown children */}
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
                              fieldErrors[
                                `navigation.items.${childOrigIdx}.label`
                              ];
                            const childHrefError =
                              fieldErrors[
                                `navigation.items.${childOrigIdx}.href`
                              ];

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
                                        moveNavigationItem(child.id, -1)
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
                                      disabled={
                                        childIdx === children.length - 1
                                      }
                                      onClick={() =>
                                        moveNavigationItem(child.id, 1)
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
                  No footer-specific rows exist in `navigation_items`. Header
                  labels and visibility above govern the primary shared menu.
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
        </div>

        <div
          id="panel-seo"
          role="tabpanel"
          aria-labelledby="tab-seo"
          hidden={activeTab !== "seo"}
        >
          <FormSection
            title="Default SEO & Social Sharing"
            description="Fallback metadata used when individual pages do not define custom SEO titles, descriptions, or Open Graph images."
          >
            <FormField
              id="default_seo_title"
              label="Default Page Title"
              hint={`${settingsDraft.default_seo_title.length}/160 characters`}
              error={fieldErrors.default_seo_title}
              className="md:col-span-2"
            >
              <Input
                id="default_seo_title"
                value={settingsDraft.default_seo_title}
                onChange={(e) =>
                  updateSettingsField("default_seo_title", e.target.value)
                }
                aria-invalid={Boolean(fieldErrors.default_seo_title)}
              />
            </FormField>

            <FormField
              id="default_seo_description"
              label="Default Meta Description"
              hint={`${settingsDraft.default_seo_description.length}/320 characters`}
              error={fieldErrors.default_seo_description}
              className="md:col-span-2"
            >
              <Textarea
                id="default_seo_description"
                rows={3}
                value={settingsDraft.default_seo_description}
                onChange={(e) =>
                  updateSettingsField("default_seo_description", e.target.value)
                }
                aria-invalid={Boolean(fieldErrors.default_seo_description)}
              />
            </FormField>

            <div className="md:col-span-2">
              <MediaAssetPicker
                id="default_og_media_id"
                label="Default Social Sharing Image (Open Graph)"
                description="Recommended landscape image (e.g. 1200x630 or 16:10) selected from existing media assets."
                value={settingsDraft.default_og_media_id}
                assets={mediaAssets}
                previewSurface="light"
                previewAspect="og"
                error={fieldErrors.default_og_media_id}
                onChange={(nextId) =>
                  updateSettingsField("default_og_media_id", nextId)
                }
              />
            </div>
          </FormSection>
        </div>
      </EditModeFieldset>
    </div>
  );
}
