"use client";

import { Command } from "cmdk";
import { useRouter } from "next/navigation";
import { FileText } from "lucide-react";
import type { NavCategory } from "@/lib/content";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  categories: NavCategory[];
  label: string;
  placeholder: string;
  empty: string;
  onNavigate: () => void;
};

/** Every typed word must appear somewhere in the item (cmdk's fuzzy default is too loose). */
function filter(_value: string, search: string, keywords?: string[]) {
  const hay = (keywords ?? []).join(" ").toLowerCase();
  const words = search.toLowerCase().split(/\s+/).filter(Boolean);
  return words.every((w) => hay.includes(w)) ? 1 : 0;
}

export function SearchPalette({ open, onOpenChange, categories, label, placeholder, empty, onNavigate }: Props) {
  const router = useRouter();
  return (
    <Command.Dialog
      open={open}
      onOpenChange={onOpenChange}
      label={label}
      filter={filter}
      overlayClassName="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm"
      contentClassName="fixed top-[12vh] left-1/2 z-50 w-[calc(100%-2rem)] max-w-xl -translate-x-1/2 overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-2xl dark:border-neutral-800 dark:bg-neutral-900"
    >
      <Command.Input
        placeholder={placeholder}
        className="w-full border-b border-neutral-200 bg-transparent px-4 py-3.5 text-base outline-none placeholder:text-neutral-400 dark:border-neutral-800"
      />
      <Command.List className="max-h-[60vh] overflow-y-auto p-2">
        <Command.Empty className="px-3 py-6 text-center text-sm text-neutral-500">{empty}</Command.Empty>
        {categories.map((cat) => (
          <Command.Group
            key={cat.key}
            heading={cat.title}
            className="[&_[cmdk-group-heading]]:px-3 [&_[cmdk-group-heading]]:pt-2 [&_[cmdk-group-heading]]:pb-1 [&_[cmdk-group-heading]]:text-xs [&_[cmdk-group-heading]]:font-semibold [&_[cmdk-group-heading]]:text-neutral-500"
          >
            {cat.docs.map((d) => (
              <Command.Item
                key={d.href}
                value={d.href}
                keywords={[d.title, d.group ?? "", cat.title]}
                onSelect={() => {
                  onOpenChange(false);
                  onNavigate();
                  router.push(d.href);
                }}
                className="flex cursor-pointer items-center gap-3 rounded-md px-3 py-2 text-sm"
              >
                <FileText className="size-4 shrink-0 text-neutral-400" aria-hidden="true" />
                <span className="min-w-0 flex-1 truncate">{d.title}</span>
                {d.group && <span className="shrink-0 truncate text-xs text-neutral-500">{d.group}</span>}
              </Command.Item>
            ))}
          </Command.Group>
        ))}
      </Command.List>
    </Command.Dialog>
  );
}
