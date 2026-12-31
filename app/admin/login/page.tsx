import type { Metadata } from "next";
import Image from "next/image";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { AdminLoginForm } from "@/components/admin/admin-login-form";
import { siteConfig } from "@/config/site";
import { getVerifiedAdminSession } from "@/lib/auth/admin";
import { sanitizeAdminRedirect } from "@/lib/auth/redirect";

export const metadata: Metadata = {
  title: "Admin Login",
  robots: {
    index: false,
    follow: false,
  },
};

interface AdminLoginPageProps {
  searchParams: Promise<{
    next?: string | string[];
    error?: string | string[];
  }>;
}

async function LoginContent({ searchParams }: AdminLoginPageProps) {
  const session = await getVerifiedAdminSession();
  if (session) {
    redirect("/admin");
  }

  const params = await searchParams;
  const rawNext = Array.isArray(params.next) ? params.next[0] : params.next;
  const rawError = Array.isArray(params.error) ? params.error[0] : params.error;

  const safeNext = sanitizeAdminRedirect(rawNext);
  const initialError =
    rawError === "unauthorized"
      ? "You do not have permission to access the admin area."
      : undefined;

  return <AdminLoginForm nextPath={safeNext} initialError={initialError} />;
}

export default function AdminLoginPage({ searchParams }: AdminLoginPageProps) {
  return (
    <main
      id="main-content"
      className="flex min-h-screen flex-1 items-center justify-center px-gutter py-12"
    >
      <div className="w-full max-w-md rounded-card border border-subtle bg-surface-white p-8 shadow-sm sm:p-10">
        <div className="mb-8 flex flex-col items-center text-center">
          <Image
            src="/logos/Vijayan D G.png"
            alt={`${siteConfig.name} logo`}
            width={112}
            height={112}
            sizes="112px"
            quality={90}
            preload
            className="mb-5 h-16 w-16 object-contain"
          />
          <h1 className="text-heading-3 font-display text-forest">
            Admin Login
          </h1>
          <p className="text-body-sm mt-2 text-text-secondary">
            {siteConfig.name}
          </p>
        </div>

        <Suspense
          fallback={
            <div
              className="h-64 animate-pulse rounded-input bg-cream"
              aria-hidden="true"
            />
          }
        >
          <LoginContent searchParams={searchParams} />
        </Suspense>
      </div>
    </main>
  );
}
