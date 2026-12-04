"use client";

import Link from "next/link";
import { useState } from "react";
import { ChevronRight } from "lucide-react";
import type { NavCategory } from "@/lib/content";

type Props = {
  categories: NavCategory[];
  pathname: string;
  onNavigate?: () => void;
};

export function Sidebar({ categories, pathname, onNavigate }: Props) {
  return (
    <nav className="space-y-1 px-3 py-4 text-sm">
      {categories.map((cat) => (
        <CategorySection key={cat.key} cat={cat} pathname={pathname} onNavigate={onNavigate} />
      ))}
    </nav>
  );
}

function CategorySection({ cat, pathname, onNavigate }: { cat: NavCategory } & Omit<Props, "categories">) {
  const isActive = cat.docs.some((d) => d.href === pathname);
  // A manual toggle only lasts until the next navigation; otherwise the active category is open.
  const [toggled, setToggled] = useState<{ path: string; open: boolean } | null>(null);
  const open = toggled?.path === pathname ? toggled.open : isActive;
  const id = `cat-${cat.key}`;

  return (
    <div>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setToggled({ path: pathname, open: !open })}
        className="flex w-full items-center justify-between rounded-md px-3 py-2 text-left font-semibold text-neutral-800 hover:bg-neutral-100 dark:text-neutral-200 dark:hover:bg-neutral-900"
      >
        {cat.title}
        <ChevronRight
          className={`size-4 shrink-0 text-neutral-500 transition-transform duration-300 ${open ? "rotate-90" : ""}`}
          aria-hidden="true"
        />
      </button>
      <div
        id={id}
        inert={!open}
        className={`grid transition-[grid-template-rows,opacity] duration-300 ease-in-out ${
          open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
        }`}
      >
        <ul className="overflow-hidden">
          {cat.docs.map((d, i) => {
            const heading = d.group && d.group !== cat.docs[i - 1]?.group ? d.group : null;
            const active = d.href === pathname;
            return (
              <li key={d.slug}>
                {heading && (
                  <p className="px-3 pt-3 pb-1 text-[11px] font-semibold tracking-wider text-neutral-500 uppercase">
                    {heading}
                  </p>
                )}
                <Link
                  href={d.href}
                  onClick={onNavigate}
                  aria-current={active ? "page" : undefined}
                  className={`my-0.5 block rounded-md py-1.5 pr-3 ${d.group ? "pl-6" : "pl-4"} ${
                    active
                      ? "bg-accent/10 font-medium text-accent"
                      : "text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900 dark:text-neutral-400 dark:hover:bg-neutral-900 dark:hover:text-neutral-100"
                  }`}
                >
                  {d.title}
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
