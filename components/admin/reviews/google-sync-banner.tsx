"use client";

import { ExternalLink } from "lucide-react";
import { GoogleIcon } from "@/components/icons/google-icon";

export interface GooglePlaceSummaryView {
  displayName: string | null;
  rating: number | null;
  userRatingCount: number | null;
  googleMapsUri: string | null;
}

export function GoogleSyncBanner({
  googleSyncConfigured,
  googleSummary,
  googleError,
}: {
  googleSyncConfigured: boolean;
  googleSummary: GooglePlaceSummaryView | null;
  googleError: string | null;
}) {
  return (
    <div
      role="note"
      className="flex flex-col gap-3 rounded-card border border-subtle bg-cream px-4 py-4 sm:flex-row sm:items-center sm:justify-between"
    >
      <div className="flex items-start gap-3">
        <span
          aria-hidden="true"
          className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-subtle bg-surface-white"
        >
          <GoogleIcon className="h-5 w-5" />
        </span>
        <div className="space-y-1 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <p className="font-medium text-forest">
              Google Business Profile Sync
            </p>
            {googleSyncConfigured ? (
              <span className="inline-flex items-center rounded-full bg-success-surface px-2 py-0.5 font-medium text-success">
                Connected
              </span>
            ) : (
              <span className="inline-flex items-center rounded-full bg-muted px-2 py-0.5 font-medium text-text-secondary">
                Setup required
              </span>
            )}
          </div>
          {googleSyncConfigured ? (
            <div className="space-y-1 text-text-secondary">
              {googleSummary &&
              googleSummary.rating !== null &&
              googleSummary.userRatingCount !== null ? (
                <p>
                  {googleSummary.displayName ? (
                    <span className="font-medium text-forest">
                      {googleSummary.displayName}:{" "}
                    </span>
                  ) : null}
                  <span className="font-semibold text-forest tabular-nums">
                    {googleSummary.rating.toFixed(1)} / 5
                  </span>{" "}
                  from{" "}
                  <span className="font-semibold text-forest tabular-nums">
                    {googleSummary.userRatingCount}
                  </span>{" "}
                  Google reviews. Synced items land as Draft so you choose which
                  verified reviews go live.
                </p>
              ) : (
                <p>
                  Click &ldquo;Sync from Google&rdquo; to import verified
                  reviews via Google Places API. New reviews default to Draft so
                  you control publication.
                </p>
              )}
              {googleError && (
                <p className="font-medium text-error">{googleError}</p>
              )}
            </div>
          ) : (
            <p className="text-text-secondary">
              Add server-only <code>GOOGLE_PLACES_API_KEY</code> and{" "}
              <code>GOOGLE_PLACE_ID</code> to your <code>.env.local</code> (and
              production environment variables) to enable live Google rating
              summary and one-click review sync. Until then, you can add
              verified Google review links manually below.
            </p>
          )}
        </div>
      </div>

      {googleSummary?.googleMapsUri && (
        <a
          href={googleSummary.googleMapsUri}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-touch shrink-0 items-center gap-1.5 rounded-button border border-subtle bg-surface-white px-3.5 text-xs font-medium text-forest transition-colors hover:bg-muted"
        >
          <span>Open on Google</span>
          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
      )}
    </div>
  );
}
