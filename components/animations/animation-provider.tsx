"use client";

import { usePathname } from "next/navigation";
import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { SmoothScroll } from "@/components/animations/smooth-scroll";
import { registerGsapPlugins, ScrollTrigger } from "@/lib/animations/gsap";

interface LoaderContextValue {
  isLoaderReady: boolean;
  markLoaderReady: () => void;
}

const LoaderContext = createContext<LoaderContextValue>({
  isLoaderReady: true,
  markLoaderReady: () => {},
});

/**
 * Returns whether the initial global loading overlay has started exiting,
 * allowing above-the-fold hero entrance animations to begin smoothly after exit.
 */
export function useLoaderReady() {
  return useContext(LoaderContext);
}

export interface AnimationProviderProps {
  children: ReactNode;
  enableSmoothScroll?: boolean;
  hasInitialLoader?: boolean;
}

/**
 * Global client boundary for GSAP ScrollTrigger + SplitText registration,
 * Lenis smooth scrolling, initial loader readiness signaling, debounced
 * height/font ScrollTrigger recalibration, and route-change refresh.
 * Preserves Server Component rendering for all descendants.
 */
export function AnimationProvider({
  children,
  enableSmoothScroll = true,
  hasInitialLoader = false,
}: AnimationProviderProps) {
  const pathname = usePathname();
  const prevPathnameRef = useRef(pathname);
  const [isLoaderReady, setIsLoaderReady] = useState(!hasInitialLoader);

  const markLoaderReady = useCallback(() => {
    setIsLoaderReady(true);
  }, []);

  const loaderValue = useMemo(
    () => ({ isLoaderReady, markLoaderReady }),
    [isLoaderReady, markLoaderReady],
  );

  useEffect(() => {
    registerGsapPlugins();

    let refreshTimerId: number | null = null;
    let lastBodyHeight = document.body.scrollHeight;

    // Single coalesced ScrollTrigger refresh scheduler (prevents layout thrashing storms).
    const scheduleRefresh = (delay = 180) => {
      if (refreshTimerId !== null) {
        window.clearTimeout(refreshTimerId);
      }
      refreshTimerId = window.setTimeout(() => {
        refreshTimerId = null;
        ScrollTrigger.refresh();
      }, delay);
    };

    // Keep ScrollTrigger offsets accurate when accordions (e.g. FAQ) expand/collapse
    // or images decode and meaningfully change document height.
    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== "undefined") {
      resizeObserver = new ResizeObserver(() => {
        const nextHeight = document.body.scrollHeight;
        if (Math.abs(nextHeight - lastBodyHeight) > 12) {
          lastBodyHeight = nextHeight;
          scheduleRefresh(220);
        }
      });
      resizeObserver.observe(document.body);
    }

    if (typeof document !== "undefined" && document.fonts?.ready) {
      void document.fonts.ready.then(() => {
        scheduleRefresh(120);
      });
    }

    const updateRippleOrigin = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const target = event.target;
      if (!(target instanceof Element)) return;
      const button = target.closest<HTMLElement>(".btn-sunex");
      if (!button) return;
      const rect = button.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      const x = ((event.clientX - rect.left) / rect.width) * 100;
      const y = ((event.clientY - rect.top) / rect.height) * 100;
      button.style.setProperty("--btn-ripple-x", `${x.toFixed(1)}%`);
      button.style.setProperty("--btn-ripple-y", `${y.toFixed(1)}%`);
    };

    document.addEventListener("pointerenter", updateRippleOrigin, true);
    document.addEventListener("pointerleave", updateRippleOrigin, true);

    return () => {
      if (refreshTimerId !== null) window.clearTimeout(refreshTimerId);
      resizeObserver?.disconnect();
      document.removeEventListener("pointerenter", updateRippleOrigin, true);
      document.removeEventListener("pointerleave", updateRippleOrigin, true);
    };
  }, []);

  // Re-calibrate ScrollTrigger once after genuine App Router navigation (skip initial mount).
  useEffect(() => {
    if (prevPathnameRef.current === pathname) return;
    prevPathnameRef.current = pathname;
    registerGsapPlugins();
    const timerId = window.setTimeout(() => {
      ScrollTrigger.refresh();
    }, 150);

    return () => window.clearTimeout(timerId);
  }, [pathname]);

  return (
    <LoaderContext.Provider value={loaderValue}>
      <div
        data-loader-ready={isLoaderReady ? "true" : "false"}
        className="contents"
      >
        {enableSmoothScroll ? <SmoothScroll /> : null}
        {children}
      </div>
    </LoaderContext.Provider>
  );
}
