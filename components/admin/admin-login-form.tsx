"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, Eye, EyeOff, Lock, LogIn, User } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils/cn";
import { adminLoginSchema, type AdminLoginInput } from "@/lib/validations/auth";

interface AdminLoginFormProps {
  nextPath?: string;
  initialError?: string;
}

export function AdminLoginForm({
  nextPath,
  initialError,
}: AdminLoginFormProps) {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [formError, setFormError] = useState<string | null>(
    initialError ?? null,
  );

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<AdminLoginInput>({
    resolver: zodResolver(adminLoginSchema),
    defaultValues: {
      username: "",
      password: "",
      next: nextPath,
    },
  });

  async function onSubmit(values: AdminLoginInput) {
    setFormError(null);

    try {
      const response = await fetch("/api/admin/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: values.username,
          password: values.password,
          next: nextPath,
        }),
      });

      const data = (await response.json().catch(() => null)) as {
        ok?: boolean;
        error?: string;
        redirectTo?: string;
      } | null;

      if (!response.ok || !data?.ok) {
        setFormError(
          data?.error || "Unable to sign in. Please check your credentials.",
        );
        return;
      }

      const target =
        data.redirectTo && data.redirectTo.startsWith("/admin")
          ? data.redirectTo
          : "/admin";

      router.replace(target);
      router.refresh();
    } catch {
      setFormError("Unable to reach the server. Please try again.");
    }
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="flex flex-col gap-5"
    >
      {formError ? (
        <Alert
          variant="destructive"
          aria-live="assertive"
          className="rounded-input px-4 py-3"
        >
          <AlertCircle
            className="mt-0.5 h-4.5 w-4.5 shrink-0 text-error"
            aria-hidden="true"
          />
          <AlertDescription className="mt-0 text-forest">
            {formError}
          </AlertDescription>
        </Alert>
      ) : null}

      <div className="flex flex-col gap-2">
        <label
          htmlFor="admin-username"
          className="text-supporting font-medium text-forest"
        >
          Username
        </label>
        <div className="relative">
          <User
            className="pointer-events-none absolute top-1/2 left-4 h-4.5 w-4.5 -translate-y-1/2 text-text-secondary"
            aria-hidden="true"
          />
          <Input
            id="admin-username"
            type="text"
            autoComplete="username"
            autoCapitalize="none"
            spellCheck={false}
            placeholder="Enter username"
            disabled={isSubmitting}
            aria-invalid={Boolean(errors.username)}
            aria-describedby={
              errors.username ? "admin-username-error" : undefined
            }
            className="pl-11"
            {...register("username")}
          />
        </div>
        {errors.username ? (
          <p
            id="admin-username-error"
            role="alert"
            className="text-supporting text-error"
          >
            {errors.username.message}
          </p>
        ) : null}
      </div>

      <div className="flex flex-col gap-2">
        <label
          htmlFor="admin-password"
          className="text-supporting font-medium text-forest"
        >
          Password
        </label>
        <div className="relative">
          <Lock
            className="pointer-events-none absolute top-1/2 left-4 h-4.5 w-4.5 -translate-y-1/2 text-text-secondary"
            aria-hidden="true"
          />
          <Input
            id="admin-password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            placeholder="Enter password"
            disabled={isSubmitting}
            aria-invalid={Boolean(errors.password)}
            aria-describedby={
              errors.password ? "admin-password-error" : undefined
            }
            className="pr-12 pl-11"
            {...register("password")}
          />
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? "Hide password" : "Show password"}
            aria-pressed={showPassword}
            disabled={isSubmitting}
            className={cn(
              "absolute top-1/2 right-1.5 inline-flex min-h-touch min-w-touch -translate-y-1/2 items-center justify-center rounded-input text-text-secondary transition-colors duration-200 hover:text-forest focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring disabled:pointer-events-none disabled:opacity-50",
            )}
          >
            {showPassword ? (
              <EyeOff className="h-4.5 w-4.5" aria-hidden="true" />
            ) : (
              <Eye className="h-4.5 w-4.5" aria-hidden="true" />
            )}
          </button>
        </div>
        {errors.password ? (
          <p
            id="admin-password-error"
            role="alert"
            className="text-supporting text-error"
          >
            {errors.password.message}
          </p>
        ) : null}
      </div>

      <Button
        type="submit"
        variant="coral"
        size="lg"
        loading={isSubmitting}
        leadingIcon={<LogIn className="h-5 w-5" />}
        className="mt-2 w-full"
      >
        {isSubmitting ? "Signing In..." : "Sign In"}
      </Button>
    </form>
  );
}
