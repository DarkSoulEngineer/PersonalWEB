"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import type { NavItem } from "./nav";
import SiteHeader from "./SiteHeader";
import SiteSidebar from "./SiteSidebar";

export default function AppShell({
  nav,
  brandName,
  shortName,
  contactHref,
  footer,
  children,
}: {
  nav: NavItem[];
  brandName: string;
  shortName: string;
  contactHref: string;
  footer: ReactNode;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  // The drawer is tied to the page it was opened on, so any navigation
  // (links, back, forward) closes it without an effect.
  const [openPath, setOpenPath] = useState<string | null>(null);
  const drawerOpen = openPath === pathname;
  const wasOpen = useRef(false);

  useEffect(() => {
    if (!drawerOpen) {
      if (wasOpen.current) document.querySelector<HTMLElement>(".topbar__toggle--mobile")?.focus();
      wasOpen.current = false;
      return;
    }
    wasOpen.current = true;
    document.querySelector<HTMLElement>("#site-sidebar .sidebar__close")?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpenPath(null);
    };
    // The drawer only exists below the desktop breakpoint.
    const desktop = window.matchMedia("(min-width: 900px)");
    const onBreakpoint = (event: MediaQueryListEvent) => {
      if (event.matches) setOpenPath(null);
    };
    window.addEventListener("keydown", onKeyDown);
    desktop.addEventListener("change", onBreakpoint);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      desktop.removeEventListener("change", onBreakpoint);
    };
  }, [drawerOpen]);

  return (
    <div className="shell" data-collapsed={collapsed} data-drawer={drawerOpen ? "open" : "closed"}>
      <SiteSidebar
        nav={nav}
        brandName={brandName}
        shortName={shortName}
        collapsed={collapsed}
        onToggleCollapsed={() => setCollapsed((value) => !value)}
        onNavigate={() => setOpenPath(null)}
        onCloseDrawer={() => setOpenPath(null)}
      />
      <button
        type="button"
        className="shell__backdrop"
        tabIndex={-1}
        aria-label="Close menu"
        onClick={() => setOpenPath(null)}
      />
      <div className="shell__main" inert={drawerOpen}>
        <SiteHeader
          nav={nav}
          contactHref={contactHref}
          drawerOpen={drawerOpen}
          onToggleDrawer={() => setOpenPath(drawerOpen ? null : pathname)}
        />
        <main id="content" className="main">
          {children}
        </main>
        {footer}
      </div>
    </div>
  );
}
