// Client-safe language data. English lives at "/", the others under "/<lang>".
export const LANGS = ["en", "hinglish", "hi"] as const;
export type Lang = (typeof LANGS)[number];
export const DEFAULT_LANG: Lang = "en";

export const SITE_NAME = "Terraform: Basic to Advanced";

/** BCP-47 tags for <html lang>, hreflang and Open Graph. */
export const LANG_TAG: Record<Lang, string> = {
  en: "en",
  hinglish: "hi-Latn",
  hi: "hi",
};

export const LANG_LABEL: Record<Lang, string> = {
  en: "English",
  hinglish: "Hinglish",
  hi: "हिंदी",
};

export const LANG_SHORT: Record<Lang, string> = {
  en: "EN",
  hinglish: "HG",
  hi: "हि",
};

type Strings = {
  description: string;
  topics: (n: number) => string;
  categories: (n: number) => string;
  startReading: string;
  search: string;
  searchPlaceholder: string;
  noResults: string;
  previous: string;
  next: string;
  empty: string;
  notTranslated: string;
  openFullScreen: string;
  figure: string;
  toggleSidebar: string;
  toggleTheme: string;
  closeMenu: string;
  language: string;
  overview: string;
  topicsTitle: string;
  reference: string;
};

export const STRINGS: Record<Lang, Strings> = {
  en: {
    description:
      "Terraform notes from the basics to advanced topics: Infrastructure as Code, HCL, providers, state, modules and every CLI command, in English, Hinglish and Hindi.",
    topics: (n) => `${n} topic${n === 1 ? "" : "s"}`,
    categories: (n) => `${n} categor${n === 1 ? "y" : "ies"}`,
    startReading: "Start reading",
    search: "Search topics…",
    searchPlaceholder: "Type to search topics…",
    noResults: "No topics found.",
    previous: "Previous",
    next: "Next",
    empty: "This topic is still being written.",
    notTranslated:
      "This page isn't translated yet, so the English version is shown.",
    openFullScreen: "Open full screen",
    figure: "Figure",
    toggleSidebar: "Toggle sidebar",
    toggleTheme: "Toggle light/dark theme",
    closeMenu: "Close menu",
    language: "Language",
    overview: "Overview",
    topicsTitle: "Topics",
    reference: "Reference",
  },
  hinglish: {
    description:
      "Terraform notes basics se advanced tak: Infrastructure as Code, HCL, providers, state, modules aur saare CLI commands, English, Hinglish aur Hindi mein.",
    topics: (n) => `${n} topics`,
    categories: (n) => `${n} categories`,
    startReading: "Padhna shuru karo",
    search: "Topics search karo…",
    searchPlaceholder: "Topic search karne ke liye type karo…",
    noResults: "Koi topic nahi mila.",
    previous: "Pichhla",
    next: "Agla",
    empty: "Ye topic abhi likha ja raha hai.",
    notTranslated:
      "Ye page abhi translate nahi hua hai, isliye English version dikhaya gaya hai.",
    openFullScreen: "Full screen kholo",
    figure: "Figure",
    toggleSidebar: "Sidebar kholo/band karo",
    toggleTheme: "Light/dark theme badlo",
    closeMenu: "Menu band karo",
    language: "Language",
    overview: "Overview",
    topicsTitle: "Topics",
    reference: "Reference",
  },
  hi: {
    description:
      "Terraform नोट्स बेसिक से एडवांस्ड तक: Infrastructure as Code, HCL, providers, state, modules और सभी CLI कमांड, अंग्रेज़ी, हिंग्लिश और हिंदी में।",
    topics: (n) => `${n} विषय`,
    categories: (n) => `${n} श्रेणियाँ`,
    startReading: "पढ़ना शुरू करें",
    search: "विषय खोजें…",
    searchPlaceholder: "विषय खोजने के लिए टाइप करें…",
    noResults: "कोई विषय नहीं मिला।",
    previous: "पिछला",
    next: "अगला",
    empty: "यह विषय अभी लिखा जा रहा है।",
    notTranslated:
      "यह पेज अभी अनुवादित नहीं है, इसलिए अंग्रेज़ी संस्करण दिखाया गया है।",
    openFullScreen: "फ़ुल स्क्रीन में खोलें",
    figure: "चित्र",
    toggleSidebar: "साइडबार खोलें/बंद करें",
    toggleTheme: "लाइट/डार्क थीम बदलें",
    closeMenu: "मेनू बंद करें",
    language: "भाषा",
    overview: "परिचय",
    topicsTitle: "विषय",
    reference: "संदर्भ",
  },
};

/** URL prefix for a language: "" for English, "/hi" for Hindi. */
export const langPrefix = (lang: Lang) =>
  lang === DEFAULT_LANG ? "" : `/${lang}`;

export const homeHref = (lang: Lang) => langPrefix(lang) || "/";

export const docHref = (lang: Lang, slug: string) =>
  `${langPrefix(lang)}/${slug}`;

/** Split a pathname into its language and the language-free rest ("" for home). */
export function parsePath(pathname: string): { lang: Lang; rest: string } {
  const parts = pathname.split("/").filter(Boolean);
  const first = parts[0] as Lang | undefined;
  if (first && first !== DEFAULT_LANG && LANGS.includes(first)) {
    return { lang: first, rest: parts.slice(1).join("/") };
  }
  return { lang: DEFAULT_LANG, rest: parts.join("/") };
}

/** The same page in another language. */
export const switchLang = (pathname: string, to: Lang) => {
  const { rest } = parsePath(pathname);
  return rest ? docHref(to, rest) : homeHref(to);
};
