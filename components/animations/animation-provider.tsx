"use client";

import { usePathname } from "next/navigation";
import { type ReactNode, useEffect } from "react";
import { SmoothScroll } from "@/components/animations/smooth-scroll";
import { registerGsapPlugins, ScrollTrigger } from "@/lib/animations/gsap";

export interface AnimationProviderProps {
  children: ReactNode;
  enableSmoothScroll?: boolean;
}

/**
 * Global client boundary for GSAP ScrollTrigger + SplitText registration,
 * Lenis smooth scrolling, and route-change ScrollTrigger refresh.
 * Preserves Server Component rendering for all descendants.
 */
export function AnimationProvider({
  children,
  enableSmoothScroll = true,
}: AnimationProviderProps) {
  const pathname = usePathname();

  useEffect(() => {
    registerGsapPlugins();

    const handleResize = () => {
      ScrollTrigger.refresh();
    };

    window.addEventListener("load", handleResize);
    return () => {
      window.removeEventListener("load", handleResize);
    };
  }, []);

  useEffect(() => {
    registerGsapPlugins();
    const timerId = window.setTimeout(() => {
      ScrollTrigger.refresh();
    }, 120);

    return () => window.clearTimeout(timerId);
  }, [pathname]);

  return (
    <>
      {enableSmoothScroll ? <SmoothScroll /> : null}
      {children}
    </>
  );
}
