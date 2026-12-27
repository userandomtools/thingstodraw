"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

/**
 * Ensures navigating to a new route without a hash fragment lands cleanly at
 * the top of the page, while preserving anchor jumps like `/#explore`.
 */
export function ScrollToTopOnRoute() {
  const pathname = usePathname();

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.location.hash) return;
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [pathname]);

  return null;
}
