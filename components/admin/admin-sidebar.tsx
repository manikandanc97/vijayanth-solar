"use client";

import * as DialogPrimitive from "@radix-ui/react-dialog";
import {
  Briefcase,
  FileText,
  FolderKanban,
  HelpCircle,
  Home,
  Image as ImageIcon,
  Inbox,
  Info,
  LayoutDashboard,
  Loader2,
  LogOut,
  PanelLeftClose,
  PanelLeftOpen,
  PhoneCall,
  Settings,
  Star,
  X,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import {
  ADMIN_NAV_GROUPS,
  ADMIN_NAV_ITEMS,
  type AdminNavIconName,
} from "@/config/admin-navigation";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils/cn";

function NavIcon({
  name,
  className,
}: {
  name: AdminNavIconName;
  className?: string;
}) {
  const iconProps = { className: cn("h-4.5 w-4.5 shrink-0", className) };
  switch (name) {
    case "dashboard":
      return <LayoutDashboard {...iconProps} aria-hidden="true" />;
    case "settings":
      return <Settings {...iconProps} aria-hidden="true" />;
    case "homepage":
      return <Home {...iconProps} aria-hidden="true" />;
    case "about":
      return <Info {...iconProps} aria-hidden="true" />;
    case "businesses":
      return <Briefcase {...iconProps} aria-hidden="true" />;
    case "contact":
      return <PhoneCall {...iconProps} aria-hidden="true" />;
    case "projects":
      return <FolderKanban {...iconProps} aria-hidden="true" />;
    case "blogs":
      return <FileText {...iconProps} aria-hidden="true" />;
    case "faqs":
      return <HelpCircle {...iconProps} aria-hidden="true" />;
    case "reviews":
      return <Star {...iconProps} aria-hidden="true" />;
    case "enquiries":
      return <Inbox {...iconProps} aria-hidden="true" />;
    case "media":
      return <ImageIcon {...iconProps} aria-hidden="true" />;
  }
}

interface SidebarContentProps {
  collapsed: boolean;
  onToggleCollapse?: () => void;
  onNavigate?: () => void;
  showCollapseControl?: boolean;
  showCloseButton?: boolean;
}

function SidebarContent({
  collapsed,
  onToggleCollapse,
  onNavigate,
  showCollapseControl = false,
  showCloseButton = false,
}: SidebarContentProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  async function handleLogout() {
    setIsLoggingOut(true);
    try {
      await fetch("/api/admin/auth/logout", {
        method: "POST",
      });
    } finally {
      router.replace("/admin/login");
      router.refresh();
    }
  }

  return (
    <div className="flex h-full flex-col bg-forest text-cream">
      {/* Brand header */}
      <div
        className={cn(
          "flex h-16 shrink-0 items-center border-b border-border-dark px-4",
          collapsed ? "justify-center" : "justify-between gap-2",
        )}
      >
        <Link
          href="/admin"
          onClick={onNavigate}
          aria-label={`${siteConfig.name} Admin Panel`}
          className={cn(
            "flex min-w-0 items-center gap-3 rounded-button focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-coral",
            collapsed && "justify-center",
          )}
        >
          <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-button bg-cream p-1">
            <Image
              src="/logos/Vijayan D G.png"
              alt=""
              width={32}
              height={32}
              sizes="32px"
              className="h-7 w-7 object-contain"
            />
          </span>
          {!collapsed ? (
            <span className="min-w-0">
              <span className="block truncate font-display text-sm font-semibold text-cream">
                {siteConfig.name}
              </span>
              <span className="block text-xs text-text-inverse-muted">
                Admin Panel
              </span>
            </span>
          ) : null}
        </Link>

        {showCloseButton ? (
          <DialogPrimitive.Close
            aria-label="Close navigation menu"
            className="inline-flex min-h-touch min-w-touch shrink-0 items-center justify-center rounded-button text-text-inverse-muted transition-colors duration-150 hover:bg-sidebar-hover hover:text-cream focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-coral"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </DialogPrimitive.Close>
        ) : null}
      </div>

      {/* Scrollable navigation */}
      <nav
        aria-label="Admin navigation"
        className="flex-1 overflow-x-hidden overflow-y-auto px-3 py-4"
      >
        <div className="space-y-5">
          {ADMIN_NAV_GROUPS.map((group) => {
            const items = ADMIN_NAV_ITEMS.filter(
              (item) => item.group === group.id,
            );
            return (
              <div key={group.id}>
                {!collapsed ? (
                  <p className="mb-1.5 px-3 text-xs font-medium tracking-wider text-text-inverse-muted/75 uppercase">
                    {group.label}
                  </p>
                ) : (
                  <span className="sr-only">{group.label}</span>
                )}
                <ul className="space-y-1">
                  {items.map((item) => {
                    const isActive =
                      item.enabled &&
                      item.href !== undefined &&
                      (item.href === "/admin"
                        ? pathname === "/admin"
                        : pathname.startsWith(item.href));

                    if (item.enabled && item.href) {
                      return (
                        <li key={item.id}>
                          <Link
                            href={item.href}
                            onClick={onNavigate}
                            aria-current={isActive ? "page" : undefined}
                            title={collapsed ? item.label : undefined}
                            className={cn(
                              "flex min-h-10 items-center gap-3 rounded-button px-3 py-2 text-supporting font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-coral",
                              collapsed && "justify-center px-2",
                              isActive
                                ? "bg-sidebar-active text-cream"
                                : "text-text-inverse-muted hover:bg-sidebar-hover hover:text-cream",
                            )}
                          >
                            <NavIcon
                              name={item.icon}
                              className={isActive ? "text-coral" : undefined}
                            />
                            {!collapsed ? (
                              <span className="truncate">{item.label}</span>
                            ) : (
                              <span className="sr-only">{item.label}</span>
                            )}
                          </Link>
                        </li>
                      );
                    }

                    return (
                      <li key={item.id}>
                        <button
                          type="button"
                          disabled
                          aria-disabled="true"
                          title={`${item.label} — Coming soon`}
                          className={cn(
                            "flex min-h-10 w-full cursor-not-allowed items-center justify-between gap-2 rounded-button px-3 py-2 text-left text-supporting text-text-inverse-muted/55",
                            collapsed && "justify-center px-2",
                          )}
                        >
                          <span className="flex min-w-0 items-center gap-3">
                            <NavIcon name={item.icon} />
                            {!collapsed ? (
                              <span className="truncate">{item.label}</span>
                            ) : (
                              <span className="sr-only">
                                {item.label} (Coming soon)
                              </span>
                            )}
                          </span>
                          {!collapsed ? (
                            <span className="shrink-0 rounded-full border border-border-dark px-2 py-0.5 text-xs text-text-inverse-muted/65">
                              Soon
                            </span>
                          ) : null}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            );
          })}
        </div>
      </nav>

      {/* Footer actions */}
      <div className="shrink-0 space-y-1 border-t border-border-dark p-3">
        {showCollapseControl && onToggleCollapse ? (
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            className={cn(
              "flex min-h-10 w-full items-center gap-3 rounded-button px-3 py-2 text-supporting text-text-inverse-muted transition-colors duration-150 hover:bg-sidebar-hover hover:text-cream focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-coral",
              collapsed && "justify-center px-2",
            )}
          >
            {collapsed ? (
              <PanelLeftOpen
                className="h-4.5 w-4.5 shrink-0"
                aria-hidden="true"
              />
            ) : (
              <PanelLeftClose
                className="h-4.5 w-4.5 shrink-0"
                aria-hidden="true"
              />
            )}
            {!collapsed ? <span>Collapse Sidebar</span> : null}
          </button>
        ) : null}

        <button
          type="button"
          onClick={() => {
            void handleLogout();
          }}
          disabled={isLoggingOut}
          aria-busy={isLoggingOut || undefined}
          title={collapsed ? "Logout" : undefined}
          className={cn(
            "flex min-h-10 w-full items-center gap-3 rounded-button px-3 py-2 text-supporting font-medium text-cream transition-colors duration-150 hover:bg-sidebar-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-coral disabled:cursor-not-allowed disabled:opacity-60",
            collapsed && "justify-center px-2",
          )}
        >
          {isLoggingOut ? (
            <Loader2
              className="h-4.5 w-4.5 shrink-0 animate-spin"
              aria-hidden="true"
            />
          ) : (
            <LogOut className="h-4.5 w-4.5 shrink-0" aria-hidden="true" />
          )}
          {!collapsed ? (
            <span>{isLoggingOut ? "Signing Out..." : "Logout"}</span>
          ) : (
            <span className="sr-only">
              {isLoggingOut ? "Signing Out..." : "Logout"}
            </span>
          )}
        </button>
      </div>
    </div>
  );
}

export interface AdminSidebarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onMobileOpenChange: (open: boolean) => void;
}

export function AdminSidebar({
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onMobileOpenChange,
}: AdminSidebarProps) {
  return (
    <>
      {/* Fixed desktop sidebar */}
      <aside
        aria-label="Admin sidebar"
        className={cn(
          "fixed inset-y-0 left-0 z-30 hidden border-r border-border-dark bg-forest transition-all duration-200 lg:block",
          collapsed ? "w-18" : "w-64",
        )}
      >
        <SidebarContent
          collapsed={collapsed}
          onToggleCollapse={onToggleCollapse}
          showCollapseControl
        />
      </aside>

      {/* Accessible mobile drawer */}
      <DialogPrimitive.Root open={mobileOpen} onOpenChange={onMobileOpenChange}>
        <DialogPrimitive.Portal>
          <DialogPrimitive.Overlay className="fixed inset-0 z-40 bg-dark/60 backdrop-blur-xs lg:hidden" />
          <DialogPrimitive.Content
            aria-label="Admin navigation drawer"
            className="fixed inset-y-0 left-0 z-50 w-72 max-w-full border-r border-border-dark bg-forest shadow-floating focus:outline-none lg:hidden"
          >
            <DialogPrimitive.Title className="sr-only">
              Admin navigation
            </DialogPrimitive.Title>
            <DialogPrimitive.Description className="sr-only">
              Navigate between CMS modules or sign out of the admin panel.
            </DialogPrimitive.Description>
            <SidebarContent
              collapsed={false}
              onNavigate={() => onMobileOpenChange(false)}
              showCloseButton
            />
          </DialogPrimitive.Content>
        </DialogPrimitive.Portal>
      </DialogPrimitive.Root>
    </>
  );
}
