"use client";

import { Check, Copy, Image as ImageIcon, Link2 } from "lucide-react";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils/cn";
import { formatBytes } from "@/lib/utils/format";
import type { MediaAssetWithUsage } from "@/services/admin-media/usage";

function formatMimeLabel(mime: string): string {
  return mime.replace("image/", "").toUpperCase();
}

export function MediaGrid({
  items,
  copiedId,
  onOpenAsset,
  onCopyUrl,
}: {
  items: readonly MediaAssetWithUsage[];
  copiedId: string | null;
  onOpenAsset: (asset: MediaAssetWithUsage) => void;
  onCopyUrl: (asset: MediaAssetWithUsage) => void;
}) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {items.map((asset) => (
        <div
          key={asset.id}
          className="group flex flex-col overflow-hidden rounded-card border border-subtle bg-surface-white transition-colors duration-150 hover:border-forest/45"
        >
          <button
            type="button"
            onClick={() => onOpenAsset(asset)}
            className="relative aspect-video w-full overflow-hidden border-b border-subtle bg-cream focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
          >
            {asset.public_url ? (
              <Image
                src={asset.public_url}
                alt={asset.alt_text || asset.file_name}
                fill
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 280px"
                className={cn(
                  asset.storage_path.startsWith("logos/")
                    ? "object-contain p-3"
                    : "object-cover",
                )}
              />
            ) : null}
            {asset.usageCount > 0 ? (
              <span className="absolute top-2 left-2 inline-flex items-center gap-1 rounded-full bg-forest/90 px-2 py-0.5 text-xs font-medium text-cream">
                <Link2 className="h-3 w-3" aria-hidden="true" />
                {asset.usageCount}
              </span>
            ) : null}
            {asset.is_illustrative ? (
              <span className="absolute top-2 right-2 rounded-full bg-warning-surface px-2 py-0.5 text-xs font-medium text-warning">
                Illustrative
              </span>
            ) : null}
          </button>

          <div className="flex flex-1 flex-col gap-2 p-3">
            <div className="min-w-0">
              <p className="truncate text-supporting font-semibold text-forest">
                {asset.file_name}
              </p>
              <p className="truncate text-xs text-text-secondary">
                {asset.alt_text || "No alt text added"}
              </p>
            </div>

            <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-subtle pt-2 text-xs text-text-secondary tabular-nums">
              <span>
                {formatMimeLabel(asset.mime_type)} ·{" "}
                {formatBytes(asset.byte_size)}
              </span>
              {asset.width && asset.height ? (
                <span>
                  {asset.width}×{asset.height}
                </span>
              ) : null}
            </div>

            <div className="flex items-center gap-2 pt-1">
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="flex-1"
                leadingIcon={<ImageIcon className="h-3.5 w-3.5" />}
                onClick={() => onOpenAsset(asset)}
              >
                Manage
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                aria-label={`Copy URL for ${asset.file_name}`}
                leadingIcon={
                  copiedId === asset.id ? (
                    <Check className="h-3.5 w-3.5 text-success" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )
                }
                onClick={() => onCopyUrl(asset)}
              >
                Copy
              </Button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
