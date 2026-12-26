export type NavIcon = "home" | "projects" | "articles" | "services" | "cv";

export type NavChild = { href: string; label: string };

export type NavItem = {
  href: string;
  label: string;
  icon: NavIcon;
  children?: NavChild[];
};

export const NAV_ITEMS: readonly NavItem[] = [
  { href: "/", label: "Home", icon: "home" },
  { href: "/projects", label: "Projects", icon: "projects" },
  { href: "/articles", label: "Articles", icon: "articles" },
  { href: "/services", label: "Services", icon: "services" },
  { href: "/cv", label: "CV", icon: "cv" },
];

export function isCurrent(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
  if (href === "/articles") return pathname === "/articles" || pathname.startsWith("/posts");
  return pathname === href || pathname.startsWith(`${href}/`);
}
