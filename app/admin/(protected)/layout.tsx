import { io } from "next/cache";
import { Suspense, type ReactNode } from "react";
import { AdminShell, DashboardSkeleton } from "@/components/admin";
import { requireAdminPage } from "@/lib/auth/admin";

async function ProtectedShellBoundary({ children }: { children: ReactNode }) {
  await io();
  const session = await requireAdminPage();

  return (
    <AdminShell adminName={session.fullName} adminRole={session.displayRole}>
      {children}
    </AdminShell>
  );
}

function AdminShellFallback() {
  return (
    <div className="flex min-h-screen w-full bg-cream text-forest">
      <div
        aria-hidden="true"
        className="hidden w-64 shrink-0 border-r border-border-dark bg-forest lg:block"
      />
      <div className="flex min-w-0 flex-1 flex-col">
        <div
          aria-hidden="true"
          className="h-16 border-b border-subtle bg-surface-white"
        />
        <main className="mx-auto w-full max-w-site flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <DashboardSkeleton />
        </main>
      </div>
    </div>
  );
}

export default function ProtectedAdminLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <Suspense fallback={<AdminShellFallback />}>
      <ProtectedShellBoundary>{children}</ProtectedShellBoundary>
    </Suspense>
  );
}
