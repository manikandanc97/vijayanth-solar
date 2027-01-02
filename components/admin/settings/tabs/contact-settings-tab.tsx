"use client";

import dynamic from "next/dynamic";
import { FormField, FormSection, LoadingSkeleton } from "@/components/admin";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { SettingsFormState } from "../settings-utils";
import type { UpdateSettingsField } from "./general-branding-seo-tabs";

const SafeMapPreview = dynamic(
  () => import("../safe-map-preview").then((mod) => mod.SafeMapPreview),
  {
    loading: () => <LoadingSkeleton className="h-48 w-full rounded-card" />,
  },
);

export function ContactSettingsTab({
  settingsDraft,
  fieldErrors,
  previewLat,
  previewLng,
  updateSettingsField,
}: {
  settingsDraft: SettingsFormState;
  fieldErrors: Record<string, string>;
  previewLat: number | null;
  previewLng: number | null;
  updateSettingsField: UpdateSettingsField;
}) {
  return (
    <div className="flex flex-col gap-6">
      <FormSection
        title="Contact Details"
        description="Leave unverified fields blank rather than entering placeholder contact information."
      >
        <FormField id="phone" label="Phone Number" error={fieldErrors.phone}>
          <Input
            id="phone"
            type="tel"
            value={settingsDraft.phone}
            onChange={(e) => updateSettingsField("phone", e.target.value)}
            placeholder="+91 ..."
            aria-invalid={Boolean(fieldErrors.phone)}
          />
        </FormField>

        <FormField id="email" label="Email Address" error={fieldErrors.email}>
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
            onChange={(e) => updateSettingsField("address", e.target.value)}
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
            onChange={(e) => updateSettingsField("map_title", e.target.value)}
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
  );
}
