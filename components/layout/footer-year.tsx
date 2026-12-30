"use client";

import { useSyncExternalStore } from "react";

interface FooterYearProps {
  fallbackYear: number;
}

const emptySubscribe = () => () => {};

/**
 * Renders the dynamic current copyright year without breaking static prerendering
 * under Next.js cacheComponents or triggering setState inside an effect.
 */
export function FooterYear({ fallbackYear }: FooterYearProps) {
  const year = useSyncExternalStore(
    emptySubscribe,
    () => new Date().getFullYear(),
    () => fallbackYear,
  );

  return <span>{year}</span>;
}
