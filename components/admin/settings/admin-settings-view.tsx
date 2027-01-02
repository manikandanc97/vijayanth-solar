"use client";

import {
  AlertTriangle,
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
  useAdminToast,
} from "@/components/admin";
import { Button } from "@/components/ui/button";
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
import {
  extractApiError,
  parseCoordinateForPreview,
  toNavigationDrafts,
  toSettingsForm,
  toSocialDrafts,
  type NavigationItemDraft,
  type SettingsFormState,
  type SettingsTabId,
  type SocialLinkDraft,
} from "./settings-utils";
import { ContactSettingsTab } from "./tabs/contact-settings-tab";
import {
  BrandingSettingsTab,
  GeneralSettingsTab,
  SeoSettingsTab,
} from "./tabs/general-branding-seo-tabs";
import { NavigationSettingsTab } from "./tabs/navigation-settings-tab";
import { SocialSettingsTab } from "./tabs/social-settings-tab";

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

      <EditModeFieldset isEditing={isEditing}>
        <div
          id="panel-general"
          role="tabpanel"
          aria-labelledby="tab-general"
          hidden={activeTab !== "general"}
        >
          <GeneralSettingsTab
            settingsDraft={settingsDraft}
            fieldErrors={fieldErrors}
            updateSettingsField={updateSettingsField}
          />
        </div>

        <div
          id="panel-branding"
          role="tabpanel"
          aria-labelledby="tab-branding"
          hidden={activeTab !== "branding"}
        >
          <BrandingSettingsTab
            settingsDraft={settingsDraft}
            mediaAssets={mediaAssets}
            fieldErrors={fieldErrors}
            updateSettingsField={updateSettingsField}
          />
        </div>

        <div
          id="panel-contact"
          role="tabpanel"
          aria-labelledby="tab-contact"
          hidden={activeTab !== "contact"}
        >
          <ContactSettingsTab
            settingsDraft={settingsDraft}
            fieldErrors={fieldErrors}
            previewLat={previewLat}
            previewLng={previewLng}
            updateSettingsField={updateSettingsField}
          />
        </div>

        <div
          id="panel-social"
          role="tabpanel"
          aria-labelledby="tab-social"
          hidden={activeTab !== "social"}
        >
          <SocialSettingsTab
            orderedSocial={orderedSocial}
            socialDraft={socialDraft}
            fieldErrors={fieldErrors}
            setSocialDraft={setSocialDraft}
            onMoveSocialItem={moveSocialItem}
          />
        </div>

        <div
          id="panel-navigation"
          role="tabpanel"
          aria-labelledby="tab-navigation"
          hidden={activeTab !== "navigation"}
        >
          <NavigationSettingsTab
            headerTopLevelNav={headerTopLevelNav}
            footerTopLevelNav={footerTopLevelNav}
            navigationDraft={navigationDraft}
            fieldErrors={fieldErrors}
            getChildNav={getChildNav}
            setNavigationDraft={setNavigationDraft}
            onMoveNavigationItem={moveNavigationItem}
          />
        </div>

        <div
          id="panel-seo"
          role="tabpanel"
          aria-labelledby="tab-seo"
          hidden={activeTab !== "seo"}
        >
          <SeoSettingsTab
            settingsDraft={settingsDraft}
            mediaAssets={mediaAssets}
            fieldErrors={fieldErrors}
            updateSettingsField={updateSettingsField}
          />
        </div>
      </EditModeFieldset>
    </div>
  );
}
