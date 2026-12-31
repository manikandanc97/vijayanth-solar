"use client";

import { Check, Link2, Share2 } from "lucide-react";
import { useEffect, useState, useSyncExternalStore } from "react";
import { WhatsAppIcon } from "@/components/icons/whatsapp-icon";
import { Button } from "@/components/ui/button";

export interface BlogShareActionsProps {
  title: string;
}

const emptySubscribe = () => () => {};
const getCanNativeShareSnapshot = () =>
  typeof navigator !== "undefined" && typeof navigator.share === "function";
const getCanNativeShareServerSnapshot = () => false;

/**
 * Functional article sharing and copy-link actions.
 * Uses only the active browser URL on click (no hardcoded domains or invented phone numbers).
 */
export function BlogShareActions({ title }: BlogShareActionsProps) {
  const [copied, setCopied] = useState(false);
  const canNativeShare = useSyncExternalStore(
    emptySubscribe,
    getCanNativeShareSnapshot,
    getCanNativeShareServerSnapshot,
  );

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 2600);
    return () => window.clearTimeout(timer);
  }, [copied]);

  const handleCopyLink = async () => {
    const url = window.location.href;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = url;
      textarea.setAttribute("readonly", "true");
      textarea.className = "fixed -left-full opacity-0";
      document.body.appendChild(textarea);
      textarea.select();
      try {
        document.execCommand("copy");
        setCopied(true);
      } finally {
        document.body.removeChild(textarea);
      }
    }
  };

  const handleShareWhatsApp = () => {
    const url = window.location.href;
    const shareUrl = `https://wa.me/?text=${encodeURIComponent(`${title} — ${url}`)}`;
    window.open(shareUrl, "_blank", "noopener,noreferrer");
  };

  const handleShareLinkedIn = () => {
    const url = window.location.href;
    const shareUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`;
    window.open(shareUrl, "_blank", "noopener,noreferrer");
  };

  const handleNativeShare = async () => {
    try {
      await navigator.share({
        title,
        url: window.location.href,
      });
    } catch {
      // User dismissed share sheet; no error state needed.
    }
  };

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-eyebrow text-text-secondary">Share this article</p>

      <div className="flex flex-wrap items-center gap-2.5">
        <Button
          variant="outline"
          size="sm"
          onClick={handleCopyLink}
          leadingIcon={
            copied ? (
              <Check className="h-4.5 w-4.5" />
            ) : (
              <Link2 className="h-4.5 w-4.5" />
            )
          }
          aria-label={copied ? "Article link copied" : "Copy article link"}
        >
          <span>{copied ? "Link Copied" : "Copy Link"}</span>
        </Button>

        <Button
          variant="outline"
          size="sm"
          onClick={handleShareWhatsApp}
          leadingIcon={<WhatsAppIcon className="h-4.5 w-4.5" />}
          aria-label="Share this article on WhatsApp"
        >
          <span>WhatsApp</span>
        </Button>

        <Button
          variant="outline"
          size="sm"
          onClick={handleShareLinkedIn}
          leadingIcon={
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.85}
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-4.5 w-4.5 shrink-0"
              aria-hidden="true"
            >
              <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
              <rect x="2" y="9" width="4" height="12" />
              <circle cx="4" cy="4" r="2" />
            </svg>
          }
          aria-label="Share this article on LinkedIn"
        >
          <span>LinkedIn</span>
        </Button>

        {canNativeShare ? (
          <Button
            variant="outline"
            size="sm"
            onClick={handleNativeShare}
            leadingIcon={<Share2 className="h-4.5 w-4.5" />}
            aria-label="Open device share menu"
          >
            <span>Share</span>
          </Button>
        ) : null}

        <span role="status" aria-live="polite" className="sr-only">
          {copied ? "Article link copied to clipboard." : ""}
        </span>
      </div>
    </div>
  );
}
