"use client";

import { useState, type ReactNode } from "react";
import { TooltipProvider } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils/cn";
import { AdminSidebar } from "./admin-sidebar";
import { AdminTopbar } from "./admin-topbar";
import { AdminToastProvider } from "./toast";

export interface AdminShellProps {
  adminName: string;
  adminRole: string;
  children: ReactNode;
}

export function AdminShell({
  adminName,
  adminRole,
  children,
}: AdminShellProps) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <TooltipProvider delayDuration={200}>
      <AdminToastProvider>
        <div className="flex min-h-screen w-full bg-cream text-forest">
          <AdminSidebar
            collapsed={sidebarCollapsed}
            onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
            mobileOpen={mobileMenuOpen}
            onMobileOpenChange={setMobileMenuOpen}
          />

          <div
            className={cn(
              "flex min-w-0 flex-1 flex-col transition-all duration-200",
              sidebarCollapsed ? "lg:pl-18" : "lg:pl-64",
            )}
          >
            <AdminTopbar
              adminName={adminName}
              adminRole={adminRole}
              onOpenMobileMenu={() => setMobileMenuOpen(true)}
            />

            <main
              id="main-content"
              className="mx-auto w-full max-w-site flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8"
            >
              {children}
            </main>
          </div>
        </div>
      </AdminToastProvider>
    </TooltipProvider>
  );
}
