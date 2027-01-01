"use client";

import { useEffect } from "react";

/**
 * Mirrors the public site's cursor-aware `.btn-sunex` ripple origin tracking
 * from `AnimationProvider` without pulling GSAP/ScrollTrigger into `/admin`.
 */
export function AdminButtonRipple() {
  useEffect(() => {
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
      document.removeEventListener("pointerenter", updateRippleOrigin, true);
      document.removeEventListener("pointerleave", updateRippleOrigin, true);
    };
  }, []);

  return null;
}
