"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useId, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from "react";
import { ArrowRight, ArrowUpRight, ChevronDown, Mail, MessageCircle, PhoneCall } from "lucide-react";

import { EMAIL, MAILTO, PHONE_DISPLAY, TEL, whatsappLink } from "@/lib/contact";

import AnnouncementBar, { type AnnouncementData } from "./registration/AnnouncementBar";
import { LogoLink } from "./Logo";
import { ThemeToggle } from "./ThemeToggle";

const primaryNav = [
  { label: "About", href: "/about" },
  { label: "Studio", href: "/studio" },
  { label: "Bootcamp", href: "/bootcamp" },
  { label: "Schools", href: "/schools" },
  { label: "Products", href: "/products" },
  { label: "Kits", href: "/kits" },
  { label: "Services", href: "/services" },
  { label: "Portfolio", href: "/portfolio" },
  // No "Contact" here: the "Talk to us" button beside the nav (and the mobile
  // menu's contact block) already go to /contact, and the room went to Kits
  // and Schools.
];

const serviceDropdown = [
  { label: "AI & ML", href: "/services/ai-machine-learning" },
  { label: "Data Science", href: "/services/data-analytics-science" },
  { label: "Web Engineering", href: "/services/web-design-development" },
  { label: "Robotics", href: "/services/robotics-automation" },
];

/** True when `href` is the page being viewed or a section of it. */
function isCurrent(pathname: string, href: string): boolean {
  const path = pathname.replace(/\/$/, "") || "/";
  return path === href || path.startsWith(`${href}/`);
}

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])';

const Header = ({ announcement }: { announcement?: AnnouncementData }) => {
  const pathname = usePathname() ?? "/";
  const [isScrolled, setIsScrolled] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const headerRef = useRef<HTMLElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const firstLinkRef = useRef<HTMLAnchorElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const menuId = useId();
  const dropdownId = useId();

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 30);
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const closeMenu = useCallback((returnFocus: boolean) => {
    setMenuOpen(false);
    if (returnFocus) toggleRef.current?.focus();
  }, []);

  // A new page closes both menus. Adjusting state during render (not in an
  // effect) is React's pattern for resetting state when a value changes.
  const [shownPath, setShownPath] = useState(pathname);
  if (shownPath !== pathname) {
    setShownPath(pathname);
    setMenuOpen(false);
    setShowDropdown(false);
  }

  // While the menu is open: the page behind it does not scroll, focus starts
  // on the first page link, and widening to desktop closes it.
  // The menu panel starts where the header ends: 72px once the registration
  // bar above it has scrolled away, lower while the bar is still on screen.
  const [panelTop, setPanelTop] = useState(72);

  useEffect(() => {
    if (!menuOpen) return;
    const root = document.documentElement;
    const previous = root.style.overflow;
    root.style.overflow = "hidden";
    firstLinkRef.current?.focus();
    const desktop = window.matchMedia("(min-width: 1024px)");
    const onWiden = (event: MediaQueryListEvent) => event.matches && setMenuOpen(false);
    desktop.addEventListener("change", onWiden);
    return () => {
      root.style.overflow = previous;
      desktop.removeEventListener("change", onWiden);
    };
  }, [menuOpen]);

  // Escape closes the mobile menu (returning focus to its button) and the
  // desktop Expertise list. Tab stays inside the header while the menu is open.
  const onHeaderKeyDown = (event: ReactKeyboardEvent<HTMLElement>) => {
    if (event.key === "Escape") {
      if (menuOpen) closeMenu(true);
      if (showDropdown) setShowDropdown(false);
      return;
    }
    if (event.key !== "Tab" || !menuOpen || headerRef.current === null) return;
    const items = [...headerRef.current.querySelectorAll<HTMLElement>(FOCUSABLE)].filter((el) => el.offsetParent !== null);
    if (items.length === 0) return;
    const first = items[0]!;
    const last = items[items.length - 1]!;
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  };

  const navLink = (href: string) =>
    `whitespace-nowrap text-[0.9375rem] font-medium transition-colors ${
      isCurrent(pathname, href)
        ? "text-black underline decoration-1 underline-offset-[6px] dark:text-white"
        : "text-black/70 hover:text-black dark:text-white/70 dark:hover:text-white"
    }`;

  return (
    <>
    {announcement !== undefined && <AnnouncementBar data={announcement} pathname={pathname} />}
    <header
      ref={headerRef}
      onKeyDown={onHeaderKeyDown}
      // Solid ground, no backdrop-filter: a filter on the header would make it
      // the containing block of the fixed menu panel below and clip it to 72px.
      className={`sticky top-0 z-[60] w-full border-b bg-[#f7f7f5] transition-colors dark:bg-[#0b0b0b] ${
        isScrolled || menuOpen ? "border-[#d6d6d1] dark:border-white/10" : "border-transparent"
      }`}
    >
      <div className="mx-auto flex h-[4.5rem] w-full max-w-[1280px] items-center justify-between gap-4 px-6 lg:px-10">
        <LogoLink height={38} priority />

        {/* Desktop: Expertise list opens on hover, click or Enter, and closes on Escape or focus leaving. */}
        <nav aria-label="Main" className="hidden items-center gap-5 lg:flex xl:gap-7">
          <div
            ref={dropdownRef}
            className="relative"
            onMouseEnter={() => setShowDropdown(true)}
            onMouseLeave={() => setShowDropdown(false)}
            onBlur={(event) => {
              if (!dropdownRef.current?.contains(event.relatedTarget as Node | null)) setShowDropdown(false);
            }}
          >
            <button
              type="button"
              className="inline-flex items-center gap-1 whitespace-nowrap text-[0.9375rem] font-medium text-black/70 transition-colors hover:text-black dark:text-white/70 dark:hover:text-white"
              aria-expanded={showDropdown}
              aria-controls={dropdownId}
              onClick={() => setShowDropdown((open) => !open)}
            >
              Expertise
              <ChevronDown className={`h-4 w-4 transition-transform motion-reduce:transition-none ${showDropdown ? "rotate-180" : ""}`} aria-hidden />
            </button>
            {showDropdown && (
              <div id={dropdownId} className="absolute left-1/2 top-full w-60 -translate-x-1/2 pt-3">
                <ul className="rounded-lg border border-[#d6d6d1] bg-white p-2 shadow-lg dark:border-white/10 dark:bg-[#141414]">
                  {serviceDropdown.map((item) => (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        aria-current={isCurrent(pathname, item.href) ? "page" : undefined}
                        className="block rounded-md px-3 py-2.5 text-[0.9375rem] text-black/80 transition-colors hover:bg-[#f7f7f5] hover:text-black dark:text-white/80 dark:hover:bg-white/5 dark:hover:text-white"
                      >
                        {item.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {primaryNav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isCurrent(pathname, item.href) ? "page" : undefined}
              className={navLink(item.href)}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2 sm:gap-3">
          <div className="hidden lg:block">
            <ThemeToggle />
          </div>
          {/* Tablet and up. Icon-only from 1024 to 1280px, where the label wrapped. */}
          <Link
            href="/contact"
            aria-label="Talk to us"
            className="hidden h-11 items-center gap-2 whitespace-nowrap rounded-full bg-[#0e0e0e] px-5 text-sm font-semibold text-white transition-colors hover:bg-black/80 sm:inline-flex dark:bg-white dark:text-[#0e0e0e] dark:hover:bg-white/85"
          >
            <PhoneCall className="h-4 w-4" aria-hidden />
            <span className="lg:hidden xl:inline">Talk to us</span>
          </Link>

          {/* Phone and tablet: a labelled button, not a bare icon. */}
          <button
            ref={toggleRef}
            type="button"
            aria-expanded={menuOpen}
            aria-controls={menuId}
            onClick={() => {
              if (menuOpen) return closeMenu(false);
              setPanelTop(Math.max(0, Math.round(headerRef.current?.getBoundingClientRect().bottom ?? 72)));
              setMenuOpen(true);
            }}
            className="inline-flex h-11 items-center gap-2.5 rounded-full border border-[#0e0e0e] px-4 text-sm font-semibold text-[#0e0e0e] transition-colors hover:bg-[#0e0e0e] hover:text-white lg:hidden dark:border-white dark:text-white dark:hover:bg-white dark:hover:text-[#0e0e0e]"
          >
            <span>{menuOpen ? "Close" : "Menu"}</span>
            <span className="relative block h-3 w-4" aria-hidden>
              <span
                className={`absolute left-0 block h-[1.5px] w-4 bg-current transition-transform motion-reduce:transition-none ${
                  menuOpen ? "top-[5px] rotate-45" : "top-0.5"
                }`}
              />
              <span
                className={`absolute left-0 block h-[1.5px] w-4 bg-current transition-transform motion-reduce:transition-none ${
                  menuOpen ? "top-[5px] -rotate-45" : "top-2"
                }`}
              />
            </span>
          </button>
        </div>
      </div>

      {/* Phone and tablet menu: drops under the bar, which stays in place. */}
      <div
        id={menuId}
        hidden={!menuOpen}
        style={{ top: panelTop }}
        className="fixed inset-x-0 bottom-0 overflow-y-auto overscroll-contain border-t border-[#d6d6d1] bg-[#f7f7f5] motion-safe:animate-[okhub-menu-in_180ms_ease-out] lg:hidden dark:border-white/10 dark:bg-[#0b0b0b]"
      >
        <div className="mx-auto grid w-full max-w-[1280px] gap-x-10 gap-y-12 px-6 pb-16 pt-8 sm:px-10 md:grid-cols-12 md:pt-12">
          <nav aria-label="Pages" className="md:col-span-7">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-black/55 dark:text-white/55">Pages</p>
            <ol className="mt-4 border-t border-[#d6d6d1] dark:border-white/10">
              {primaryNav.map((item, index) => {
                const current = isCurrent(pathname, item.href);
                return (
                  <li key={item.href} className="border-b border-[#d6d6d1] dark:border-white/10">
                    <Link
                      ref={index === 0 ? firstLinkRef : undefined}
                      href={item.href}
                      aria-current={current ? "page" : undefined}
                      onClick={() => closeMenu(false)}
                      className="group flex min-h-16 items-center gap-5 py-3"
                    >
                      <span className="w-7 text-sm tabular-nums text-black/45 dark:text-white/45">{String(index + 1).padStart(2, "0")}</span>
                      <span
                        className={`flex-1 font-display text-[1.75rem] font-semibold leading-tight tracking-[-0.03em] sm:text-4xl ${
                          current ? "text-black underline decoration-2 underline-offset-[7px] dark:text-white" : "text-black/85 dark:text-white/85"
                        }`}
                      >
                        {item.label}
                      </span>
                      {current ? (
                        <span className="text-xs font-semibold uppercase tracking-[0.14em] text-black/55 dark:text-white/55">You are here</span>
                      ) : (
                        <ArrowRight
                          className="h-5 w-5 text-black/40 transition-transform group-hover:translate-x-1 motion-reduce:transition-none dark:text-white/40"
                          aria-hidden
                        />
                      )}
                    </Link>
                  </li>
                );
              })}
            </ol>
          </nav>

          <div className="space-y-12 md:col-span-5">
            <nav aria-label="Expertise">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-black/55 dark:text-white/55">Expertise</p>
              <ul className="mt-4 grid grid-cols-2 border-t border-[#d6d6d1] md:grid-cols-1 dark:border-white/10">
                {serviceDropdown.map((item) => (
                  <li key={item.href} className="border-b border-[#d6d6d1] dark:border-white/10">
                    <Link
                      href={item.href}
                      aria-current={isCurrent(pathname, item.href) ? "page" : undefined}
                      onClick={() => closeMenu(false)}
                      className="flex min-h-12 items-center justify-between gap-2 py-3 pr-2 text-base font-medium text-black/80 hover:text-black dark:text-white/80 dark:hover:text-white"
                    >
                      {item.label}
                      <ArrowUpRight className="h-4 w-4 shrink-0 text-black/40 dark:text-white/40" aria-hidden />
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            <section aria-label="Get in touch" className="space-y-5">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-black/55 dark:text-white/55">Get in touch</p>
              <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-1">
                <Link href="/contact" onClick={() => closeMenu(false)} className="btn-primary w-full">
                  Talk to us <ArrowRight className="h-4 w-4" aria-hidden />
                </Link>
                <a href={whatsappLink()} target="_blank" rel="noreferrer" className="btn-secondary w-full">
                  <MessageCircle className="h-4 w-4" aria-hidden /> WhatsApp
                </a>
              </div>
              <ul className="space-y-1 text-base">
                <li>
                  <a href={TEL} className="inline-flex min-h-11 items-center gap-3 text-black/80 hover:text-black dark:text-white/80 dark:hover:text-white">
                    <PhoneCall className="h-4 w-4 text-black/50 dark:text-white/50" aria-hidden />
                    {PHONE_DISPLAY}
                  </a>
                </li>
                <li>
                  <a href={MAILTO} className="inline-flex min-h-11 items-center gap-3 text-black/80 hover:text-black dark:text-white/80 dark:hover:text-white">
                    <Mail className="h-4 w-4 text-black/50 dark:text-white/50" aria-hidden />
                    {EMAIL}
                  </a>
                </li>
              </ul>
              <div className="flex items-center justify-between border-t border-[#d6d6d1] pt-5 dark:border-white/10">
                <span className="text-sm text-black/65 dark:text-white/65">Light or dark</span>
                <ThemeToggle />
              </div>
            </section>
          </div>
        </div>
      </div>
    </header>
    </>
  );
};

export default Header;
