"use client";

import { usePathname } from "next/navigation";
import { type ReactNode, useRef } from "react";
import { gsap, useMotion } from "@/lib/animations/gsap";
import { MOTION_PRESETS } from "@/lib/animations/presets";
import { cn } from "@/lib/utils/cn";

interface FooterScrollRevealProps {
  children: ReactNode;
  className?: string;
}

export function FooterScrollReveal({
  children,
  className,
}: FooterScrollRevealProps) {
  const scopeRef = useRef<HTMLDivElement | null>(null);
  const pathname = usePathname();

  useMotion(
    () => {
      const scope = scopeRef.current;
      const footer = scope?.closest("footer");
      if (!scope || !footer) return;

      const preset = MOTION_PRESETS.footerReveal;
      const columns = scope.querySelectorAll("[data-footer-col]");
      const outro = scope.querySelectorAll(
        "[data-footer-watermark], [data-footer-divider], [data-footer-bottom]",
      );
      const media = gsap.matchMedia();

      media.add(
        {
          desktop: MOTION_PRESETS.desktopQuery,
          mobile: MOTION_PRESETS.mobileQuery,
        },
        ({ conditions }) => {
          const main = conditions?.desktop
            ? document.querySelector("main")
            : null;
          const timeline = gsap.timeline({
            defaults: { ease: MOTION_PRESETS.ease.reveal },
            scrollTrigger: {
              trigger: main ?? footer,
              start: main ? preset.desktopStart : preset.mobileStart,
              end: "max",
              scrub: preset.scrub,
            },
          });

          timeline
            .from(
              columns,
              {
                y: preset.columnY,
                opacity: preset.columnOpacity,
                duration: preset.columnDuration,
                stagger: preset.stagger,
              },
              0,
            )
            .from(
              outro,
              {
                y: preset.outroY,
                opacity: preset.outroOpacity,
                duration: preset.outroDuration,
                stagger: preset.stagger,
              },
              preset.outroStart,
            );
        },
      );

      return () => media.revert();
    },
    { scope: scopeRef, dependencies: [pathname] },
  );

  return (
    <div ref={scopeRef} className={cn("relative z-10 w-full", className)}>
      {children}
    </div>
  );
}
