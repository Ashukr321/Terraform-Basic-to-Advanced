"use client";

import Link from "next/link";
import { LANGS, LANG_LABEL, LANG_SHORT, LANG_TAG, switchLang, type Lang } from "@/lib/i18n";

export function LangSwitcher({ lang, pathname, label }: { lang: Lang; pathname: string; label: string }) {
  return (
    <nav
      aria-label={label}
      className="flex items-center rounded-lg border border-neutral-200 p-0.5 text-xs dark:border-neutral-800"
    >
      {LANGS.map((l) => (
        <Link
          key={l}
          href={switchLang(pathname, l)}
          hrefLang={LANG_TAG[l]}
          lang={LANG_TAG[l]}
          aria-current={l === lang ? "true" : undefined}
          title={LANG_LABEL[l]}
          className={`rounded-md px-2 py-1 font-medium ${
            l === lang
              ? "bg-neutral-900 text-white dark:bg-white dark:text-neutral-900"
              : "text-neutral-600 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white"
          }`}
        >
          <span className="sm:hidden">{LANG_SHORT[l]}</span>
          <span className="hidden sm:inline">{LANG_LABEL[l]}</span>
        </Link>
      ))}
    </nav>
  );
}
