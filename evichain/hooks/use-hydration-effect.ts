"use client";

import { useEffect, useRef } from "react";

/**
 * Runs a browser-only loader once after hydration, outside the render pass, so
 * restoring persisted state never cascades renders during the commit.
 */
export function useHydrationEffect(run: () => void) {
  const latest = useRef(run);

  useEffect(() => {
    latest.current = run;
  });

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => latest.current());
    return () => window.cancelAnimationFrame(frame);
  }, []);
}
