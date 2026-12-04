import type { MetadataRoute } from "next";
import { getSite } from "@/lib/content";
import { LANGS, LANG_TAG, docHref, homeHref } from "@/lib/i18n";

const BASE = (process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000").replace(/\/$/, "");

export default function sitemap(): MetadataRoute.Sitemap {
  const alt = (path: (l: (typeof LANGS)[number]) => string) => ({
    languages: Object.fromEntries(LANGS.map((l) => [LANG_TAG[l], BASE + path(l)])),
  });
  return LANGS.flatMap((lang) => [
    { url: BASE + homeHref(lang), changeFrequency: "weekly" as const, priority: 1, alternates: alt(homeHref) },
    ...getSite(lang).docs.map((d) => ({
      url: BASE + d.href,
      changeFrequency: "weekly" as const,
      priority: 0.7,
      alternates: alt((l) => docHref(l, d.slug)),
    })),
  ]);
}
