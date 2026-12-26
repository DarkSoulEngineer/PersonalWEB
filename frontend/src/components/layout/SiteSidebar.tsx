"use client";

import { useState, type ReactElement } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import RadioPlayer from "@/components/radio/RadioPlayer";
import { RADIO_STATION, useRadio } from "@/components/radio/radio-context";
import {
  ArticleIcon,
  ChevronRightIcon,
  CloseIcon,
  FolderIcon,
  HomeIcon,
  PanelLeftIcon,
  ResumeIcon,
  ShieldIcon,
  VolumeIcon,
  VolumeMuteIcon,
} from "@/components/ui/icons";
import { isCurrent, type NavIcon, type NavItem } from "./nav";

const ICONS: Record<NavIcon, ReactElement> = {
  home: <HomeIcon />,
  projects: <FolderIcon />,
  articles: <ArticleIcon />,
  services: <ShieldIcon />,
  cv: <ResumeIcon />,
};

function MuteButton() {
  const { muted, toggleMute } = useRadio();
  return (
    <button
      type="button"
      className="icon-btn sidebar__mute"
      onClick={toggleMute}
      aria-pressed={muted}
      aria-label={muted ? `Unmute ${RADIO_STATION} radio` : `Mute ${RADIO_STATION} radio`}
      title={muted ? "Unmute radio" : "Mute radio"}
    >
      {muted ? <VolumeMuteIcon /> : <VolumeIcon />}
    </button>
  );
}

export default function SiteSidebar({
  nav,
  brandName,
  shortName,
  collapsed,
  onToggleCollapsed,
  onNavigate,
  onCloseDrawer,
}: {
  nav: NavItem[];
  brandName: string;
  shortName: string;
  collapsed: boolean;
  onToggleCollapsed: () => void;
  onNavigate: () => void;
  onCloseDrawer: () => void;
}) {
  const pathname = usePathname();
  const [overrides, setOverrides] = useState<Record<string, boolean>>({});

  function handleNavigate(event: { preventDefault: () => void }, href: string) {
    onNavigate();
    if (pathname !== href) return;
    event.preventDefault();
    if (window.location.hash) {
      window.history.replaceState(window.history.state, "", `${window.location.pathname}${window.location.search}`);
    }
    window.scrollTo({ top: 0, left: 0 });
  }

  return (
    <aside id="site-sidebar" className="sidebar" aria-label="Site navigation">
      <div className="sidebar__top">
        <Link href="/" className="brand" onNavigate={(event) => handleNavigate(event, "/")}>
          <span className="brand__mark" aria-hidden>M</span>
          <span className="brand__name side-label">{brandName}</span>
        </Link>
        <button
          type="button"
          className="icon-btn sidebar__toggle"
          onClick={onToggleCollapsed}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          aria-expanded={!collapsed}
          aria-controls="site-sidebar"
        >
          <PanelLeftIcon />
        </button>
        <button type="button" className="icon-btn sidebar__close" onClick={onCloseDrawer} aria-label="Close menu">
          <CloseIcon />
        </button>
      </div>

      <nav className="sidebar__nav" aria-label="Main">
        <ul>
          {nav.map((item) => {
            const section = isCurrent(pathname, item.href);
            const exact = pathname === item.href;
            const open = overrides[item.href] ?? section;
            const listId = `sub-${item.icon}`;
            return (
              <li key={item.href}>
                <div className="side-item" data-active={section}>
                  <Link
                    href={item.href}
                    className="side-link"
                    aria-current={exact ? "page" : undefined}
                    onNavigate={(event) => handleNavigate(event, item.href)}
                  >
                    {ICONS[item.icon]}
                    <span className="side-label">{item.label}</span>
                  </Link>
                  {item.children ? (
                    <button
                      type="button"
                      className="side-chevron"
                      aria-expanded={open}
                      aria-controls={listId}
                      aria-label={`${open ? "Hide" : "Show"} ${item.label} pages`}
                      onClick={() => setOverrides((current) => ({ ...current, [item.href]: !open }))}
                    >
                      <ChevronRightIcon />
                    </button>
                  ) : null}
                </div>
                {item.children ? (
                  <ul id={listId} className="side-sub" hidden={!open}>
                    {item.children.map((child) => (
                      <li key={child.href}>
                        <Link
                          href={child.href}
                          className="side-sublink"
                          aria-current={pathname === child.href ? "page" : undefined}
                          onNavigate={(event) => handleNavigate(event, child.href)}
                        >
                          {child.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="sidebar__radio">
        <RadioPlayer />
      </div>
      <div className="sidebar__foot">
        <span className="sidebar__who side-label">{shortName}</span>
        <MuteButton />
      </div>
    </aside>
  );
}
