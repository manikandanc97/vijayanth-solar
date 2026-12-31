"use client";

import { ExternalLink, MapPin } from "lucide-react";
import {
  buildSafeGoogleMapsEmbedUrl,
  isSafeGoogleMapsUrl,
} from "@/lib/validations/settings";

export interface SafeMapPreviewProps {
  title: string | null;
  statusLabel: string | null;
  directionsUrl: string | null;
  latitude: number | null;
  longitude: number | null;
}

export function SafeMapPreview({
  title,
  statusLabel,
  directionsUrl,
  latitude,
  longitude,
}: SafeMapPreviewProps) {
  const safeDirectionsUrl =
    directionsUrl && isSafeGoogleMapsUrl(directionsUrl) ? directionsUrl : null;

  const embedUrl = buildSafeGoogleMapsEmbedUrl({
    latitude,
    longitude,
    directionsUrl: safeDirectionsUrl,
    fallbackLabel: statusLabel,
  });

  return (
    <div className="flex flex-col gap-3 rounded-card border border-subtle bg-cream/40 p-4 md:col-span-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-supporting font-semibold text-forest">
          <MapPin className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Safe Map Preview</span>
        </div>
        {safeDirectionsUrl ? (
          <a
            href={safeDirectionsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-forest underline-offset-4 hover:underline"
          >
            <span>Open in Google Maps</span>
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        ) : null}
      </div>

      {embedUrl ? (
        <div className="overflow-hidden rounded-input border border-subtle bg-surface-white">
          <iframe
            title={title || "Office location map preview"}
            src={embedUrl}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            sandbox="allow-scripts allow-same-origin allow-popups"
            className="h-72 w-full border-0"
          />
        </div>
      ) : (
        <div className="flex h-48 flex-col items-center justify-center gap-2 rounded-input border border-dashed border-subtle bg-surface-white px-4 text-center">
          <MapPin className="h-6 w-6 text-text-secondary" aria-hidden="true" />
          <p className="text-supporting font-medium text-forest">
            No valid map location configured
          </p>
          <p className="max-w-md text-xs text-text-secondary">
            Enter valid coordinates or a supported Google Maps URL (such as
            https://www.google.com/maps/search/?api=1&amp;query=...) to preview
            the map safely.
          </p>
        </div>
      )}

      <p className="text-xs text-text-secondary">
        Preview embeds are generated exclusively from validated coordinates or
        Google Maps search URLs. Arbitrary HTML and iframe markup are never
        accepted.
      </p>
    </div>
  );
}
