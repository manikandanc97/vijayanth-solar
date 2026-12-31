"use client";

import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Info,
  X,
} from "lucide-react";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { cn } from "@/lib/utils/cn";

export type AdminToastVariant = "success" | "error" | "warning" | "info";

export interface AdminToastItem {
  id: string;
  title: string;
  description?: string;
  variant: AdminToastVariant;
  durationMs: number;
}

export interface AdminToastOptions {
  title: string;
  description?: string;
  variant?: AdminToastVariant;
  durationMs?: number;
}

interface AdminToastContextValue {
  toast: (options: AdminToastOptions) => string;
  dismiss: (id: string) => void;
}

const AdminToastContext = createContext<AdminToastContextValue | null>(null);

const DEFAULT_DURATION_MS = 4500;

const variantStyles: Record<AdminToastVariant, string> = {
  success: "border-success/30 bg-surface-white text-forest",
  error: "border-error/30 bg-surface-white text-forest",
  warning: "border-warning/30 bg-surface-white text-forest",
  info: "border-info/30 bg-surface-white text-forest",
};

const variantIconStyles: Record<AdminToastVariant, string> = {
  success: "text-success",
  error: "text-error",
  warning: "text-warning",
  info: "text-info",
};

function ToastIcon({ variant }: { variant: AdminToastVariant }) {
  const iconClass = cn("h-5 w-5 shrink-0", variantIconStyles[variant]);
  switch (variant) {
    case "success":
      return <CheckCircle2 className={iconClass} aria-hidden="true" />;
    case "error":
      return <AlertCircle className={iconClass} aria-hidden="true" />;
    case "warning":
      return <AlertTriangle className={iconClass} aria-hidden="true" />;
    case "info":
      return <Info className={iconClass} aria-hidden="true" />;
  }
}

export function AdminToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<AdminToastItem[]>([]);
  const timersRef = useRef<Map<string, ReturnType<typeof setTimeout>>>(
    new Map(),
  );

  const dismiss = useCallback((id: string) => {
    const existingTimer = timersRef.current.get(id);
    if (existingTimer) {
      clearTimeout(existingTimer);
      timersRef.current.delete(id);
    }
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const toast = useCallback(
    ({
      title,
      description,
      variant = "info",
      durationMs = DEFAULT_DURATION_MS,
    }: AdminToastOptions) => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      const item: AdminToastItem = {
        id,
        title,
        description,
        variant,
        durationMs,
      };
      setToasts((prev) => [...prev.slice(-4), item]);

      if (durationMs > 0) {
        const timer = setTimeout(() => {
          dismiss(id);
        }, durationMs);
        timersRef.current.set(id, timer);
      }

      return id;
    },
    [dismiss],
  );

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      timers.forEach((timer) => clearTimeout(timer));
      timers.clear();
    };
  }, []);

  const value = useMemo(() => ({ toast, dismiss }), [toast, dismiss]);

  return (
    <AdminToastContext.Provider value={value}>
      {children}
      <div
        aria-label="Notifications"
        className="pointer-events-none fixed right-4 bottom-4 z-50 flex w-full max-w-sm flex-col gap-2.5 sm:right-6 sm:bottom-6"
      >
        {toasts.map((item) => (
          <div
            key={item.id}
            role={item.variant === "error" ? "alert" : "status"}
            aria-live={item.variant === "error" ? "assertive" : "polite"}
            className={cn(
              "pointer-events-auto flex items-start gap-3 rounded-card border p-4 shadow-floating transition-colors duration-200",
              variantStyles[item.variant],
            )}
          >
            <ToastIcon variant={item.variant} />
            <div className="min-w-0 flex-1">
              <p className="text-supporting font-semibold text-forest">
                {item.title}
              </p>
              {item.description ? (
                <p className="mt-0.5 text-supporting text-text-secondary">
                  {item.description}
                </p>
              ) : null}
            </div>
            <button
              type="button"
              onClick={() => dismiss(item.id)}
              aria-label="Dismiss notification"
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-button text-text-secondary transition-colors duration-150 hover:bg-cream hover:text-forest focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        ))}
      </div>
    </AdminToastContext.Provider>
  );
}

export function useAdminToast(): AdminToastContextValue {
  const ctx = useContext(AdminToastContext);
  if (!ctx) {
    throw new Error("useAdminToast must be used within AdminToastProvider.");
  }
  return ctx;
}
