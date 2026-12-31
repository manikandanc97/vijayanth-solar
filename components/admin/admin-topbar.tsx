"use client";

import {
  ChevronDown,
  ExternalLink,
  Loader2,
  LogOut,
  Menu,
  ShieldCheck,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ADMIN_NAV_ITEMS } from "@/config/admin-navigation";
import { cn } from "@/lib/utils/cn";

export interface AdminTopbarProps {
  adminName: string;
  adminRole: string;
  onOpenMobileMenu: () => void;
}

function getPageTitleFromPath(pathname: string): string {
  const matched = ADMIN_NAV_ITEMS.find(
    (item) =>
      item.enabled &&
      item.href !== undefined &&
      (item.href === "/admin"
        ? pathname === "/admin"
        : pathname.startsWith(item.href)),
  );
  return matched?.label ?? "Admin Panel";
}

export function AdminTopbar({
  adminName,
  adminRole,
  onOpenMobileMenu,
}: AdminTopbarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const menuContainerRef = useRef<HTMLDivElement>(null);

  const pageTitle = getPageTitleFromPath(pathname);

  useEffect(() => {
    if (!menuOpen) return;

    function handleClickOutside(event: MouseEvent) {
      if (
        menuContainerRef.current &&
        !menuContainerRef.current.contains(event.target as Node)
      ) {
        setMenuOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setMenuOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [menuOpen]);

  async function handleLogout() {
    setIsLoggingOut(true);
    try {
      await fetch("/api/admin/auth/logout", {
        method: "POST",
      });
    } finally {
      setMenuOpen(false);
      router.replace("/admin/login");
      router.refresh();
    }
  }

  return (
    <header className="sticky top-0 z-20 flex h-16 shrink-0 items-center justify-between gap-3 border-b border-subtle bg-surface-white px-4 sm:px-6 lg:px-8">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="inline-flex min-h-touch min-w-touch shrink-0 items-center justify-center rounded-button border border-subtle bg-surface-white text-forest transition-colors duration-150 hover:bg-cream focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring lg:hidden"
        >
          <Menu className="h-5 w-5" aria-hidden="true" />
        </button>

        <div className="min-w-0">
          <p className="truncate font-display text-base font-semibold text-forest sm:text-lg">
            {pageTitle}
          </p>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2 sm:gap-3">
        <Link
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-10 items-center gap-2 rounded-button border border-subtle bg-surface-white px-3 text-supporting font-medium text-forest transition-colors duration-150 hover:border-forest/40 hover:bg-cream focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring sm:px-3.5"
        >
          <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span className="hidden sm:inline">View Website</span>
        </Link>

        {/* Admin account menu */}
        <div ref={menuContainerRef} className="relative">
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-haspopup="menu"
            aria-expanded={menuOpen}
            aria-label="Admin account menu"
            className="inline-flex min-h-10 items-center gap-2 rounded-button border border-subtle bg-cream/60 px-2.5 text-supporting font-medium text-forest transition-colors duration-150 hover:border-forest/40 hover:bg-cream focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring sm:px-3"
          >
            <span
              aria-hidden="true"
              className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-forest text-cream"
            >
              <ShieldCheck className="h-4 w-4" />
            </span>
            <span className="hidden max-w-32 truncate sm:inline">
              {adminRole}
            </span>
            <ChevronDown
              className={cn(
                "h-4 w-4 shrink-0 text-text-secondary transition-transform duration-150",
                menuOpen && "rotate-180",
              )}
              aria-hidden="true"
            />
          </button>

          {menuOpen ? (
            <div
              role="menu"
              aria-label="Account options"
              className="absolute right-0 mt-2 w-56 rounded-card border border-subtle bg-surface-white p-1.5 shadow-floating"
            >
              <div className="border-b border-subtle px-3 py-2.5">
                <p className="truncate text-supporting font-semibold text-forest">
                  {adminName}
                </p>
                <p className="text-xs text-text-secondary">{adminRole}</p>
              </div>
              <div className="pt-1.5">
                <button
                  type="button"
                  role="menuitem"
                  disabled={isLoggingOut}
                  onClick={() => {
                    void handleLogout();
                  }}
                  className="flex min-h-10 w-full items-center gap-2.5 rounded-button px-3 py-2 text-left text-supporting font-medium text-forest transition-colors duration-150 hover:bg-cream focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring disabled:opacity-60"
                >
                  {isLoggingOut ? (
                    <Loader2
                      className="h-4 w-4 shrink-0 animate-spin"
                      aria-hidden="true"
                    />
                  ) : (
                    <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
                  )}
                  <span>{isLoggingOut ? "Signing Out..." : "Log Out"}</span>
                </button>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </header>
  );
}
