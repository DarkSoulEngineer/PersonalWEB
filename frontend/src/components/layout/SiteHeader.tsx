"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { MailIcon, MenuIcon } from "@/components/ui/icons";
import type { NavItem } from "./nav";
import ThemeToggle from "./ThemeToggle";

type Crumb = { label: string; href?: string };

function breadcrumbFor(pathname: string, nav: NavItem[]): Crumb[] {
  const home: Crumb = { label: "Home", href: "/" };
  if (pathname === "/") return [{ label: "Home" }];
  for (const item of nav) {
    if (item.href === "/") continue;
    if (item.href === pathname) return [home, { label: item.label }];
    const child = item.children?.find((entry) => entry.href === pathname);
    if (child) return [home, { label: item.label, href: item.href }, { label: child.label }];
  }
  return [home, { label: "Page not found" }];
}

export default function SiteHeader({
  nav,
  contactHref,
  drawerOpen,
  onToggleDrawer,
}: {
  nav: NavItem[];
  contactHref: string;
  drawerOpen: boolean;
  onToggleDrawer: () => void;
}) {
  const pathname = usePathname();
  const crumbs = breadcrumbFor(pathname, nav);

  return (
    <header className="site-header">
      <button
        type="button"
        className="icon-btn topbar__toggle topbar__toggle--mobile"
        onClick={onToggleDrawer}
        aria-label={drawerOpen ? "Close menu" : "Open menu"}
        aria-expanded={drawerOpen}
        aria-controls="site-sidebar"
      >
        <MenuIcon />
      </button>
      <span className="topbar__divider" aria-hidden>/</span>
      <nav className="crumbs" aria-label="Breadcrumb">
        <ol>
          {crumbs.map((crumb, index) => {
            const last = index === crumbs.length - 1;
            return (
              <li key={`${crumb.label}-${index}`}>
                {index > 0 ? <span className="crumbs__sep" aria-hidden>/</span> : null}
                {crumb.href && !last ? (
                  <Link href={crumb.href}>{crumb.label}</Link>
                ) : (
                  <span aria-current={last ? "page" : undefined}>{crumb.label}</span>
                )}
              </li>
            );
          })}
        </ol>
      </nav>
      <div className="topbar__end">
        <ThemeToggle />
        <Link href={contactHref} className="btn btn-primary btn-sm">
          <MailIcon />
          Contact
        </Link>
      </div>
    </header>
  );
}
