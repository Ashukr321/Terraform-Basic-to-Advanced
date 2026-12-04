"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import { PanelLeft, Search, X } from "lucide-react";
import type { NavCategory } from "@/lib/content";
import { LANG_TAG, SITE_NAME, STRINGS, homeHref, parsePath, type Lang } from "@/lib/i18n";
import { Logo } from "./Logo";
import { Sidebar } from "./Sidebar";
import { SearchPalette } from "./SearchPalette";
import { ThemeToggle } from "./ThemeToggle";
import { LangSwitcher } from "./LangSwitcher";

const noop = () => () => {};
const isMacClient = () => /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);

function Brand({ lang }: { lang: Lang }) {
  return (
    <Link href={homeHref(lang)} className="flex items-center gap-2 font-semibold whitespace-nowrap">
      <Logo />
      <span className="truncate">Terraform</span>
    </Link>
  );
}

export function Shell({ nav, children }: { nav: Record<Lang, NavCategory[]>; children: React.ReactNode }) {
  const pathname = usePathname();
  const { lang } = parsePath(pathname);
  const t = STRINGS[lang];
  const categories = nav[lang];

  const [desktopOpen, setDesktopOpen] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const isMac = useSyncExternalStore(noop, isMacClient, () => false);

  const toggleSidebar = useCallback(() => {
    if (window.matchMedia("(min-width: 1024px)").matches) setDesktopOpen((o) => !o);
    else setMobileOpen((o) => !o);
  }, []);
  const closeMobile = useCallback(() => setMobileOpen(false), []);

  useEffect(() => {
    document.documentElement.lang = LANG_TAG[lang];
  }, [lang]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const mod = e.ctrlKey || e.metaKey;
      // e.code keeps these working with Shift held and on non-US keyboard layouts.
      if (mod && e.code === "KeyK") {
        e.preventDefault();
        setSearchOpen((o) => !o);
        return;
      }
      if (mod && !e.shiftKey && e.code === "KeyB") {
        e.preventDefault();
        toggleSidebar();
        return;
      }
      if (e.key === "Escape") {
        setMobileOpen(false);
        return;
      }
      const el = e.target as HTMLElement | null;
      const typing = !!el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName));
      if (typing || mod || e.altKey || e.code !== "Slash") return;
      e.preventDefault();
      if (e.shiftKey) toggleSidebar();
      else setSearchOpen(true);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [toggleSidebar]);

  const iconBtn =
    "rounded-md p-2 text-neutral-600 hover:bg-neutral-100 dark:text-neutral-400 dark:hover:bg-neutral-900";

  return (
    <div className="flex min-h-dvh">
      {/* Desktop sidebar: width animates 16rem <-> 0, inner wrapper keeps its width so nothing reflows. */}
      <aside
        aria-label={SITE_NAME}
        inert={!desktopOpen}
        className={`sticky top-0 hidden h-dvh shrink-0 overflow-hidden border-neutral-200 transition-[width,visibility] duration-300 ease-in-out lg:block dark:border-neutral-800 ${
          desktopOpen ? "visible w-64 border-r" : "invisible w-0"
        }`}
      >
        <div className="flex h-full w-64 flex-col">
          <div className="flex h-14 shrink-0 items-center border-b border-neutral-200 px-5 dark:border-neutral-800">
            <Brand lang={lang} />
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto">
            <Sidebar categories={categories} pathname={pathname} />
          </div>
        </div>
      </aside>

      {/* Mobile drawer */}
      <div
        onClick={closeMobile}
        aria-hidden="true"
        className={`fixed inset-0 z-40 bg-black/60 transition-opacity duration-300 lg:hidden ${
          mobileOpen ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      />
      <aside
        aria-label={SITE_NAME}
        inert={!mobileOpen}
        className={`fixed inset-y-0 left-0 z-50 flex w-72 max-w-[85vw] flex-col border-r border-neutral-200 bg-white transition-[translate,visibility] duration-300 ease-in-out lg:hidden dark:border-neutral-800 dark:bg-neutral-950 ${
          mobileOpen ? "visible translate-x-0" : "invisible -translate-x-full"
        }`}
      >
        <div className="flex h-14 shrink-0 items-center justify-between border-b border-neutral-200 px-4 dark:border-neutral-800">
          <Brand lang={lang} />
          <button type="button" onClick={closeMobile} aria-label={t.closeMenu} className={iconBtn}>
            <X className="size-4" />
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto">
          <Sidebar categories={categories} pathname={pathname} onNavigate={closeMobile} />
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-14 items-center gap-2 border-b border-neutral-200 bg-white/80 px-3 backdrop-blur sm:px-4 dark:border-neutral-800 dark:bg-neutral-950/80">
          <button
            type="button"
            onClick={toggleSidebar}
            aria-label={t.toggleSidebar}
            title={`${t.toggleSidebar} (${isMac ? "⌘" : "Ctrl"}+B)`}
            className={iconBtn}
          >
            <PanelLeft className="size-4" />
          </button>
          <div className={desktopOpen ? "lg:hidden" : ""}>
            <Brand lang={lang} />
          </div>
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            className="ml-1 flex min-w-0 flex-1 items-center gap-2 rounded-lg border border-neutral-200 px-3 py-1.5 text-sm text-neutral-500 hover:border-neutral-300 sm:max-w-xs dark:border-neutral-800 dark:hover:border-neutral-700"
          >
            <Search className="size-4 shrink-0" aria-hidden="true" />
            <span className="min-w-0 flex-1 truncate text-left">{t.search}</span>
            <kbd className="hidden shrink-0 rounded border border-neutral-200 px-1.5 font-sans text-[11px] sm:inline dark:border-neutral-700">
              {isMac ? "⌘ K" : "Ctrl K"}
            </kbd>
          </button>
          <div className="ml-auto flex items-center gap-1">
            <LangSwitcher lang={lang} pathname={pathname} label={t.language} />
            <ThemeToggle label={t.toggleTheme} />
          </div>
        </header>
        <main className="min-w-0 flex-1">{children}</main>
      </div>

      <SearchPalette
        open={searchOpen}
        onOpenChange={setSearchOpen}
        categories={categories}
        label={`${SITE_NAME}: ${t.search}`}
        placeholder={t.searchPlaceholder}
        empty={t.noResults}
        onNavigate={closeMobile}
      />
    </div>
  );
}
