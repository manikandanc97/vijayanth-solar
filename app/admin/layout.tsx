import type { Metadata } from "next";
import type { ReactNode } from "react";
import { AdminButtonRipple } from "@/components/admin/admin-button-ripple";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: {
    default: `Admin | ${siteConfig.name}`,
    template: `%s | ${siteConfig.name}`,
  },
  robots: {
    index: false,
    follow: false,
    nocache: true,
    googleBot: {
      index: false,
      follow: false,
      noimageindex: true,
    },
  },
};

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-1 flex-col bg-cream text-forest">
      <AdminButtonRipple />
      {children}
    </div>
  );
}
