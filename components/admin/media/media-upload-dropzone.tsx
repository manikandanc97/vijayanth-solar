"use client";

import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  UploadCloud,
  X,
} from "lucide-react";
import { useCallback, useRef, useState, type DragEvent } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils/cn";
import type { MediaAssetWithUsage } from "@/services/admin-media.service";

export interface UploadQueueItem {
  id: string;
  fileName: string;
  sizeBytes: number;
  progress: number;
  status: "queued" | "uploading" | "success" | "duplicate" | "error";
  message?: string;
  duplicateAssetId?: string;
}

export interface MediaUploadDropzoneProps {
  multiple?: boolean;
  compact?: boolean;
  endpoint?: string;
  onUploaded?: (asset: MediaAssetWithUsage) => void;
  onDuplicate?: (duplicateAssetId: string, message: string) => void;
}

const ACCEPTED_TYPES = "image/jpeg,image/png,image/webp,image/avif";

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function uploadFileWithProgress(
  endpoint: string,
  file: File,
  onProgress: (percent: number) => void,
): Promise<{
  status: number;
  body: {
    ok: boolean;
    data?: MediaAssetWithUsage;
    error?: {
      code?: string;
      message?: string;
      fieldErrors?: Record<string, string[]>;
    };
  } | null;
}> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", endpoint);
    xhr.responseType = "json";

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && event.total > 0) {
        onProgress(
          Math.min(100, Math.round((event.loaded / event.total) * 100)),
        );
      }
    };

    xhr.onload = () => {
      let body = xhr.response;
      if (typeof body === "string") {
        try {
          body = JSON.parse(body);
        } catch {
          body = null;
        }
      }
      resolve({ status: xhr.status, body });
    };

    xhr.onerror = () => {
      reject(new Error("Network error while uploading image."));
    };

    const formData = new FormData();
    formData.append("file", file);
    xhr.send(formData);
  });
}

export function MediaUploadDropzone({
  multiple = true,
  compact = false,
  endpoint = "/api/admin/media",
  onUploaded,
  onDuplicate,
}: MediaUploadDropzoneProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [queue, setQueue] = useState<UploadQueueItem[]>([]);
  const [isUploading, setIsUploading] = useState(false);

  const processFiles = useCallback(
    async (fileList: FileList | File[]) => {
      const files = Array.from(fileList);
      if (files.length === 0) return;

      const selectedFiles = multiple ? files : files.slice(0, 1);
      const newItems: UploadQueueItem[] = selectedFiles.map((file, idx) => ({
        id: `${Date.now()}-${idx}-${file.name}`,
        fileName: file.name,
        sizeBytes: file.size,
        progress: 0,
        status: "queued",
      }));

      setQueue((prev) => [...newItems, ...prev]);
      setIsUploading(true);

      for (let i = 0; i < selectedFiles.length; i += 1) {
        const file = selectedFiles[i];
        const queueItem = newItems[i];
        if (!file || !queueItem) continue;

        setQueue((prev) =>
          prev.map((item) =>
            item.id === queueItem.id ? { ...item, status: "uploading" } : item,
          ),
        );

        try {
          const result = await uploadFileWithProgress(endpoint, file, (pct) => {
            setQueue((prev) =>
              prev.map((item) =>
                item.id === queueItem.id ? { ...item, progress: pct } : item,
              ),
            );
          });

          if (
            result.status >= 200 &&
            result.status < 300 &&
            result.body?.ok &&
            result.body.data
          ) {
            const uploadedAsset = result.body.data;
            setQueue((prev) =>
              prev.map((item) =>
                item.id === queueItem.id
                  ? {
                      ...item,
                      progress: 100,
                      status: "success",
                      message: `Uploaded as ${uploadedAsset.file_name}`,
                    }
                  : item,
              ),
            );
            onUploaded?.(uploadedAsset);
          } else if (result.status === 409) {
            const duplicateId =
              result.body?.error?.fieldErrors?.duplicateAssetId?.[0];
            const msg =
              result.body?.error?.message ||
              "Duplicate image already exists in the media library.";
            setQueue((prev) =>
              prev.map((item) =>
                item.id === queueItem.id
                  ? {
                      ...item,
                      progress: 100,
                      status: "duplicate",
                      message: msg,
                      duplicateAssetId: duplicateId,
                    }
                  : item,
              ),
            );
            if (duplicateId) {
              onDuplicate?.(duplicateId, msg);
            }
          } else {
            const msg =
              result.body?.error?.message ||
              "Upload failed. Please verify the image format and size.";
            setQueue((prev) =>
              prev.map((item) =>
                item.id === queueItem.id
                  ? { ...item, status: "error", message: msg }
                  : item,
              ),
            );
          }
        } catch (err) {
          const msg =
            err instanceof Error
              ? err.message
              : "Network error while uploading image.";
          setQueue((prev) =>
            prev.map((item) =>
              item.id === queueItem.id
                ? { ...item, status: "error", message: msg }
                : item,
            ),
          );
        }
      }

      setIsUploading(false);
      if (inputRef.current) {
        inputRef.current.value = "";
      }
    },
    [endpoint, multiple, onDuplicate, onUploaded],
  );

  const handleDragOver = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    if (!isDragging) setIsDragging(true);
  };

  const handleDragLeave = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    setIsDragging(false);
    if (event.dataTransfer.files && event.dataTransfer.files.length > 0) {
      void processFiles(event.dataTransfer.files);
    }
  };

  return (
    <div className="flex flex-col gap-3">
      <div
        role="region"
        aria-label="Image upload dropzone"
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={cn(
          "flex flex-col items-center justify-center gap-3 rounded-card border-2 border-dashed text-center transition-colors duration-150",
          compact ? "p-5" : "p-8",
          isDragging
            ? "border-forest bg-cream"
            : "border-subtle bg-cream/40 hover:border-forest/45",
        )}
      >
        <span
          aria-hidden="true"
          className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-surface-white text-forest shadow-xs"
        >
          <UploadCloud className="h-5 w-5" />
        </span>

        <div className="space-y-1">
          <p className="text-supporting font-semibold text-forest">
            {multiple
              ? "Drag and drop images here, or browse files"
              : "Drag and drop an image here, or browse"}
          </p>
          <p className="text-xs text-text-secondary">
            Approved formats: JPEG, PNG, WebP, AVIF up to 10 MB. SVGs and
            executables are blocked.
          </p>
        </div>

        <input
          ref={inputRef}
          type="file"
          accept={ACCEPTED_TYPES}
          multiple={multiple}
          className="sr-only"
          onChange={(event) => {
            if (event.target.files && event.target.files.length > 0) {
              void processFiles(event.target.files);
            }
          }}
        />

        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={isUploading}
          leadingIcon={<UploadCloud className="h-4 w-4" />}
          onClick={() => inputRef.current?.click()}
        >
          {isUploading
            ? "Uploading..."
            : multiple
              ? "Select Images"
              : "Select Image"}
        </Button>
      </div>

      {queue.length > 0 ? (
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-medium text-text-secondary">
              Upload Activity ({queue.length})
            </p>
            {!isUploading ? (
              <Button
                type="button"
                variant="link"
                size="sm"
                leadingIcon={<X className="h-3.5 w-3.5" />}
                onClick={() => setQueue([])}
                className="h-auto p-0 text-xs text-text-secondary hover:text-forest"
              >
                Clear list
              </Button>
            ) : null}
          </div>

          <ul className="flex max-h-48 flex-col gap-2 overflow-y-auto">
            {queue.map((item) => (
              <li
                key={item.id}
                className="flex flex-col gap-1.5 rounded-input border border-subtle bg-surface-white px-3 py-2 text-xs"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-2">
                    {item.status === "uploading" || item.status === "queued" ? (
                      <Loader2
                        className="h-3.5 w-3.5 shrink-0 animate-spin text-forest"
                        aria-hidden="true"
                      />
                    ) : item.status === "success" ? (
                      <CheckCircle2
                        className="h-3.5 w-3.5 shrink-0 text-success"
                        aria-hidden="true"
                      />
                    ) : (
                      <AlertCircle
                        className={cn(
                          "h-3.5 w-3.5 shrink-0",
                          item.status === "duplicate"
                            ? "text-warning"
                            : "text-error",
                        )}
                        aria-hidden="true"
                      />
                    )}
                    <span className="truncate font-medium text-forest">
                      {item.fileName}
                    </span>
                  </div>
                  <span className="shrink-0 text-text-secondary tabular-nums">
                    {formatBytes(item.sizeBytes)}
                  </span>
                </div>

                {item.status === "uploading" ? (
                  <progress
                    value={item.progress}
                    max={100}
                    aria-label={`Uploading ${item.fileName}`}
                    className="h-1.5 w-full overflow-hidden rounded-full accent-forest"
                  />
                ) : null}

                {item.message ? (
                  <p
                    className={cn(
                      "text-xs",
                      item.status === "success"
                        ? "text-success"
                        : item.status === "duplicate"
                          ? "text-warning"
                          : "text-error",
                    )}
                  >
                    {item.message}
                  </p>
                ) : null}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
