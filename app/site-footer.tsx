"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

export function SiteFooter({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  return (
    <footer className={pathname === "/" ? "site-footer site-footer--home" : "site-footer"}>
      {children}
    </footer>
  );
}
