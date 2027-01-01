/**
 * Server-only Google Places API (New) integration for fetching live Google
 * Business Profile aggregate ratings and customer reviews.
 *
 * Never import this module from Client Components or expose
 * `GOOGLE_PLACES_API_KEY` via `NEXT_PUBLIC_`.
 */

export interface GooglePlaceReviewInput {
  externalId: string;
  reviewerName: string;
  quote: string;
  rating: number | null;
  sourceLabel: string;
  sourceUrl: string | null;
  reviewedAt: string | null;
}

export interface GooglePlaceSummary {
  placeId: string;
  displayName: string | null;
  rating: number | null;
  userRatingCount: number | null;
  googleMapsUri: string | null;
  reviews: GooglePlaceReviewInput[];
}

export interface GooglePlacesConfig {
  apiKey: string;
  placeId: string;
}

export function getGooglePlacesConfig(): GooglePlacesConfig | null {
  const apiKey = process.env.GOOGLE_PLACES_API_KEY?.trim() ?? "";
  const placeId = process.env.GOOGLE_PLACE_ID?.trim() ?? "";
  if (!apiKey || !placeId) {
    return null;
  }
  return { apiKey, placeId };
}

export function isGooglePlacesConfigured(): boolean {
  return getGooglePlacesConfig() !== null;
}

function sanitizeHttpUrl(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "http:" || parsed.protocol === "https:") {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

function toIsoDate(value: unknown): string | null {
  if (typeof value !== "string" || !value.trim()) return null;
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return null;
  return parsed.toISOString().slice(0, 10);
}

function clampRating(value: unknown): number | null {
  if (typeof value !== "number" || !Number.isFinite(value)) return null;
  const rounded = Math.round(value);
  if (rounded < 1 || rounded > 5) return null;
  return rounded;
}

interface GooglePlacesApiReview {
  name?: string;
  rating?: number;
  text?: { text?: string };
  originalText?: { text?: string };
  authorAttribution?: {
    displayName?: string;
    uri?: string;
  };
  publishTime?: string;
  googleMapsUri?: string;
}

interface GooglePlacesApiResponse {
  id?: string;
  displayName?: { text?: string };
  rating?: number;
  userRatingCount?: number;
  googleMapsUri?: string;
  reviews?: GooglePlacesApiReview[];
}

export async function fetchGooglePlaceDetails(): Promise<GooglePlaceSummary> {
  const config = getGooglePlacesConfig();
  if (!config) {
    throw new Error(
      "Google Places API is not configured. Add GOOGLE_PLACES_API_KEY and GOOGLE_PLACE_ID to your server environment variables.",
    );
  }

  const encodedPlaceId = encodeURIComponent(config.placeId);
  const endpoint = `https://places.googleapis.com/v1/places/${encodedPlaceId}`;

  const response = await fetch(endpoint, {
    method: "GET",
    headers: {
      "X-Goog-Api-Key": config.apiKey,
      "X-Goog-FieldMask":
        "id,displayName,rating,userRatingCount,googleMapsUri,reviews",
      Accept: "application/json",
    },
    cache: "no-store",
  });

  if (!response.ok) {
    const errorText = await response.text().catch(() => "");
    console.error(
      "[google-places] API request failed:",
      response.status,
      errorText.slice(0, 300),
    );
    throw new Error(
      `Google Places API returned HTTP ${response.status}. Verify GOOGLE_PLACES_API_KEY and GOOGLE_PLACE_ID.`,
    );
  }

  const data = (await response.json()) as GooglePlacesApiResponse;
  const placeMapsUrl = sanitizeHttpUrl(data.googleMapsUri);

  const rawReviews = Array.isArray(data.reviews) ? data.reviews : [];
  const reviews: GooglePlaceReviewInput[] = [];

  for (const item of rawReviews) {
    const quote = (item.originalText?.text ?? item.text?.text ?? "").trim();
    const reviewerName = (item.authorAttribution?.displayName ?? "").trim();

    if (reviewerName.length < 2 || quote.length < 10) {
      continue;
    }

    const sourceUrl =
      sanitizeHttpUrl(item.googleMapsUri) ??
      sanitizeHttpUrl(item.authorAttribution?.uri) ??
      placeMapsUrl;

    if (!sourceUrl) {
      continue;
    }

    const externalId =
      typeof item.name === "string" && item.name.trim()
        ? item.name.trim()
        : `${reviewerName}:${toIsoDate(item.publishTime) ?? "unknown"}`;

    reviews.push({
      externalId,
      reviewerName: reviewerName.slice(0, 120),
      quote: quote.slice(0, 3000),
      rating: clampRating(item.rating),
      sourceLabel: "Google Review",
      sourceUrl,
      reviewedAt: toIsoDate(item.publishTime),
    });
  }

  const rawRating =
    typeof data.rating === "number" && Number.isFinite(data.rating)
      ? Math.round(data.rating * 10) / 10
      : null;

  const rawCount =
    typeof data.userRatingCount === "number" &&
    Number.isFinite(data.userRatingCount) &&
    data.userRatingCount >= 0
      ? Math.round(data.userRatingCount)
      : null;

  return {
    placeId: data.id ?? config.placeId,
    displayName:
      typeof data.displayName?.text === "string" ? data.displayName.text : null,
    rating: rawRating,
    userRatingCount: rawCount,
    googleMapsUri: placeMapsUrl,
    reviews,
  };
}
