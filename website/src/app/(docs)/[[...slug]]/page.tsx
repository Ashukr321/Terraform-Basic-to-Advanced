import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, ChevronRight, ExternalLink, Languages } from "lucide-react";
import { getDoc, getSite, type Doc } from "@/lib/content";
import {
  LANGS,
  LANG_TAG,
  SITE_NAME,
  STRINGS,
  docHref,
  homeHref,
  parsePath,
  type Lang,
} from "@/lib/i18n";
import { Markdown } from "@/components/Markdown";

export const dynamicParams = false;

type Params = { params: Promise<{ slug?: string[] }> };

export function generateStaticParams() {
  return LANGS.flatMap((lang) => {
    const prefix = lang === "en" ? [] : [lang];
    return [
      { slug: prefix },
      ...getSite(lang).docs.map((d) => ({ slug: [...prefix, ...d.slug.split("/")] })),
    ];
  });
}

async function resolve(params: Params["params"]) {
  const { slug = [] } = await params;
  return parsePath("/" + slug.map(decodeURIComponent).join("/"));
}

const alternates = (rest: string) => ({
  canonical: rest ? docHref("en", rest) : "/",
  languages: Object.fromEntries(
    LANGS.map((l) => [LANG_TAG[l], rest ? docHref(l, rest) : homeHref(l)]),
  ),
});

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { lang, rest } = await resolve(params);
  if (!rest) {
    return {
      title: { absolute: SITE_NAME },
      description: STRINGS[lang].description,
      alternates: { ...alternates(""), canonical: homeHref(lang) },
      openGraph: { title: SITE_NAME, description: STRINGS[lang].description, url: homeHref(lang), locale: LANG_TAG[lang] },
    };
  }
  const doc = getDoc(lang, rest);
  if (!doc) return {};
  const title = `${doc.title} — ${doc.category.title}`;
  const description = doc.description || STRINGS[lang].description;
  return {
    title,
    description,
    alternates: { ...alternates(rest), canonical: doc.href },
    openGraph: { type: "article", title, description, url: doc.href, locale: LANG_TAG[lang] },
    twitter: { card: "summary", title, description },
  };
}

export default async function Page({ params }: Params) {
  const { lang, rest } = await resolve(params);
  if (!rest) return <Home lang={lang} />;
  const doc = getDoc(lang, rest);
  if (!doc) notFound();
  return <DocPage doc={doc} />;
}

function Home({ lang }: { lang: Lang }) {
  const t = STRINGS[lang];
  const { categories, docs } = getSite(lang);
  return (
    <div lang={LANG_TAG[lang]} className="mx-auto max-w-5xl px-4 py-12 sm:px-8 sm:py-16">
      <p className="inline-flex rounded-full border border-neutral-200 px-3 py-1 text-xs font-medium text-neutral-600 dark:border-neutral-800 dark:text-neutral-400">
        {t.topics(docs.length)} · {t.categories(categories.length)}
      </p>
      <h1 className="mt-5 text-4xl font-bold tracking-tight text-balance sm:text-5xl">{SITE_NAME}</h1>
      <p className="mt-4 max-w-2xl text-lg text-neutral-600 dark:text-neutral-400">{t.description}</p>
      {docs[0] && (
        <Link
          href={docs[0].href}
          className="mt-8 inline-flex items-center gap-2 rounded-lg bg-neutral-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-neutral-700 dark:bg-white dark:text-neutral-900 dark:hover:bg-neutral-200"
        >
          {t.startReading}
          <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
      )}
      <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((c) => (
          <section
            key={c.key}
            className="rounded-xl border border-neutral-200 p-5 dark:border-neutral-800 dark:bg-neutral-900/40"
          >
            <h2 className="font-semibold">{c.title}</h2>
            <ul className="mt-3 space-y-1.5 text-sm">
              {c.docs.map((d) => (
                <li key={d.slug}>
                  <Link
                    href={d.href}
                    className="text-neutral-600 hover:text-accent dark:text-neutral-400 dark:hover:text-accent"
                  >
                    {d.title}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}

function DocPage({ doc }: { doc: Doc }) {
  const t = STRINGS[doc.lang];
  const { docs } = getSite(doc.lang);
  const i = docs.findIndex((d) => d.slug === doc.slug);
  const prev = docs[i - 1];
  const next = docs[i + 1];
  const crumbs = [doc.category.title, doc.group].filter(Boolean) as string[];

  return (
    <article lang={LANG_TAG[doc.lang]} className="mx-auto max-w-5xl px-4 py-8 sm:px-8 sm:py-10">
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1 text-sm text-neutral-500">
        <Link href={homeHref(doc.lang)} className="hover:text-neutral-900 dark:hover:text-neutral-100">
          {SITE_NAME}
        </Link>
        {crumbs.map((c) => (
          <span key={c} className="flex items-center gap-1">
            <ChevronRight className="size-3.5" aria-hidden="true" />
            {c}
          </span>
        ))}
        <ChevronRight className="size-3.5" aria-hidden="true" />
        <span aria-current="page" className="text-neutral-900 dark:text-neutral-100">
          {doc.title}
        </span>
      </nav>

      <h1 className="mt-4 text-3xl font-bold tracking-tight text-balance sm:text-4xl">{doc.title}</h1>

      {!doc.translated && (
        <p className="mt-4 flex items-start gap-2 rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-sm text-amber-900 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200">
          <Languages className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          {t.notTranslated}
        </p>
      )}

      <div className="prose prose-neutral mt-6 max-w-none dark:prose-invert prose-a:text-accent prose-a:underline-offset-2 prose-code:before:content-none prose-code:after:content-none prose-pre:overflow-x-auto prose-img:rounded-lg prose-th:whitespace-nowrap">
        {doc.empty ? <p className="text-neutral-500 italic">{t.empty}</p> : <Markdown doc={doc} />}

        {doc.images.map((img, n) => (
          <figure key={img.src}>
            <a href={img.src} target="_blank" rel="noopener noreferrer">
              {/* eslint-disable-next-line @next/next/no-img-element -- repo images of unknown size, served as-is */}
              <img src={img.src} alt={`${doc.title}: ${img.alt}`} loading="lazy" className="w-full border border-neutral-200 dark:border-neutral-800" />
            </a>
            <figcaption>
              {t.figure} {n + 1} · {img.path.split("/").pop()}
            </figcaption>
          </figure>
        ))}

        {doc.visualizations.map((v) => (
          <figure key={v.src}>
            <iframe
              src={v.src}
              title={v.title}
              sandbox="allow-scripts"
              loading="lazy"
              className="h-[520px] w-full rounded-lg border border-neutral-200 bg-white dark:border-neutral-800"
            />
            <figcaption className="flex items-center justify-between gap-2">
              {v.title}
              <a href={v.src} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1">
                {t.openFullScreen}
                <ExternalLink className="size-3.5" aria-hidden="true" />
              </a>
            </figcaption>
          </figure>
        ))}
      </div>

      {(prev || next) && (
        <nav className="mt-12 grid gap-3 border-t border-neutral-200 pt-6 sm:grid-cols-2 dark:border-neutral-800">
          {prev ? <PrevNext doc={prev} label={t.previous} dir="prev" /> : <span />}
          {next && <PrevNext doc={next} label={t.next} dir="next" />}
        </nav>
      )}
    </article>
  );
}

function PrevNext({ doc, label, dir }: { doc: Doc; label: string; dir: "prev" | "next" }) {
  return (
    <Link
      href={doc.href}
      rel={dir}
      className={`group rounded-xl border border-neutral-200 p-4 hover:border-accent dark:border-neutral-800 ${
        dir === "next" ? "text-right sm:col-start-2" : ""
      }`}
    >
      <span className={`flex items-center gap-1 text-xs text-neutral-500 ${dir === "next" ? "justify-end" : ""}`}>
        {dir === "prev" && <ArrowLeft className="size-3.5" aria-hidden="true" />}
        {label}
        {dir === "next" && <ArrowRight className="size-3.5" aria-hidden="true" />}
      </span>
      <span className="mt-1 block font-medium group-hover:text-accent">{doc.title}</span>
    </Link>
  );
}
