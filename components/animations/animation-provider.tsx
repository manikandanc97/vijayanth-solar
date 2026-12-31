"use client";

import { usePathname } from "next/navigation";
import {
  createContext,
  type ReactNode,
  Suspense,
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
  unlockScroll: () => void;
}

const LoaderContext = createContext<LoaderContextValue>({
  isLoaderReady: true,
  markLoaderReady: () => {},
  unlockScroll: () => {},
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
function RouteRefreshListener({ onChange }: { onChange: () => void }) {
  const pathname = usePathname();

  useEffect(() => {
    onChange();
  }, [pathname, onChange]);

  return null;
}

export function AnimationProvider({
  children,
  enableSmoothScroll = true,
  hasInitialLoader = false,
}: AnimationProviderProps) {
  const scheduleRefreshRef = useRef<(() => void) | null>(null);
  const triggerRefresh = useCallback(() => {
    scheduleRefreshRef.current?.();
  }, []);
  const [isLoaderReady, setIsLoaderReady] = useState(!hasInitialLoader);
  const [isScrollUnlocked, setIsScrollUnlocked] = useState(!hasInitialLoader);

  const markLoaderReady = useCallback(() => {
    setIsLoaderReady(true);
  }, []);
  const unlockScroll = useCallback(() => {
    setIsScrollUnlocked(true);
  }, []);

  const loaderValue = useMemo(
    () => ({ isLoaderReady, markLoaderReady, unlockScroll }),
    [isLoaderReady, markLoaderReady, unlockScroll],
  );

  useEffect(() => {
    registerGsapPlugins();
    ScrollTrigger.config({ autoRefreshEvents: "none" });

    let refreshTimerId: number | null = null;
    let lastBodyHeight = document.body.offsetHeight;
    let lastWidth = window.innerWidth;
    let lastHeight = window.innerHeight;

    const scheduleRefresh = () => {
      if (refreshTimerId !== null) {
        window.clearTimeout(refreshTimerId);
      }
      refreshTimerId = window.setTimeout(() => {
        refreshTimerId = null;
        ScrollTrigger.refresh();
      }, 160);
    };
    scheduleRefreshRef.current = scheduleRefresh;

    const onResize = () => {
      const { innerWidth, innerHeight } = window;
      if (
        innerWidth === lastWidth &&
        ScrollTrigger.isTouch === 1 &&
        Math.abs(innerHeight - lastHeight) <= lastHeight * 0.25
      )
        return;
      lastWidth = innerWidth;
      lastHeight = innerHeight;
      scheduleRefresh();
    };
    const onVisible = () => {
      if (!document.hidden) scheduleRefresh();
    };

    // Keep ScrollTrigger offsets accurate when accordions (e.g. FAQ) expand/collapse
    // or images decode and meaningfully change document height.
    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== "undefined") {
      resizeObserver = new ResizeObserver(() => {
        const nextHeight = document.body.offsetHeight;
        if (nextHeight !== lastBodyHeight) {
          lastBodyHeight = nextHeight;
          scheduleRefresh();
        }
      });
      resizeObserver.observe(document.body);
    }

    document.fonts.addEventListener("loadingdone", scheduleRefresh);
    window.addEventListener("resize", onResize);
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("pageshow", scheduleRefresh);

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
      scheduleRefreshRef.current = null;
      if (refreshTimerId !== null) window.clearTimeout(refreshTimerId);
      resizeObserver?.disconnect();
      document.fonts.removeEventListener("loadingdone", scheduleRefresh);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("pageshow", scheduleRefresh);
      document.removeEventListener("pointerenter", updateRippleOrigin, true);
      document.removeEventListener("pointerleave", updateRippleOrigin, true);
    };
  }, []);

  useEffect(() => {
    scheduleRefreshRef.current?.();
  }, [isScrollUnlocked]);

  return (
    <LoaderContext.Provider value={loaderValue}>
      <div
        data-loader-ready={isLoaderReady ? "true" : "false"}
        className="contents"
      >
        <Suspense fallback={null}>
          <RouteRefreshListener onChange={triggerRefresh} />
        </Suspense>
        {enableSmoothScroll && isScrollUnlocked ? <SmoothScroll /> : null}
        {children}
      </div>
    </LoaderContext.Provider>
  );
}
