// Build-time loader for the markdown notes that live in the repo root.
// Every page is prerendered, so these fs calls never run on the server at runtime;
// the turbopackIgnore hints stop Turbopack from tracing the whole repo.
import fs from "node:fs";
import path from "node:path";
import { DEFAULT_LANG, LANGS, STRINGS, docHref, type Lang } from "./i18n";

export const CONTENT_ROOT = path.resolve(
  /*turbopackIgnore: true*/ process.env.CONTENT_DIR ??
    path.join(/*turbopackIgnore: true*/ process.cwd(), ".."),
);

/** Folders that are never notes or servable assets. */
const SKIP_DIRS = new Set(["website", "node_modules", ".git", ".claude"]);
/** Translations mirror the English paths: translations/<lang>/<path>. */
const TRANSLATIONS_DIR = "translations";
const IMAGE_RE = /\.(svg|png|jpe?g|webp|gif)$/i;
const ASSET_RE = /\.(svg|png|jpe?g|webp|gif|html)$/i;
const MD_RE = /\.md$/i;
/**
 * Repo-relative images the site never shows or serves.
 * The whiteboard photos: their text is typed into the notes instead.
 */
export const IGNORED_IMAGES: string[] = [
  "resources/1.png",
  "resources/2.png",
  "resources/3.png",
  "resources/4.png",
];
export const isIgnored = (rel: string) => IGNORED_IMAGES.includes(rel);

const ACRONYMS: Record<string, string> = {
  iac: "IaC",
  hcl: "HCL",
  aws: "AWS",
  gcp: "GCP",
  cli: "CLI",
  api: "API",
  vpc: "VPC",
  ec2: "EC2",
  s3: "S3",
  iam: "IAM",
  ci: "CI",
  cd: "CD",
};

// ---------- small fs helpers (all paths are repo-relative, posix style) ----------

const abs = (rel: string) => path.join(/*turbopackIgnore: true*/ CONTENT_ROOT, rel);
const exists = (rel: string) => fs.existsSync(/*turbopackIgnore: true*/ abs(rel));
const read = (rel: string) =>
  fs.readFileSync(/*turbopackIgnore: true*/ abs(rel), "utf8");
const join = (...p: string[]) => path.posix.join(...p).replace(/^\.\//, "");

function list(rel: string) {
  return fs
    .readdirSync(/*turbopackIgnore: true*/ abs(rel), { withFileTypes: true })
    .filter((d) => !d.name.startsWith("."))
    .sort((a, b) => a.name.localeCompare(b.name, "en", { numeric: true }));
}
const subDirs = (rel: string) =>
  list(rel)
    .filter((d) => d.isDirectory() && !SKIP_DIRS.has(d.name))
    .map((d) => join(rel, d.name));
const files = (rel: string, re: RegExp) =>
  list(rel)
    .filter((d) => d.isFile() && re.test(d.name))
    .map((d) => join(rel, d.name));

function walkFiles(rel: string, re: RegExp, skipTranslations = true): string[] {
  const out = files(rel, re);
  for (const d of subDirs(rel)) {
    if (skipTranslations && d === TRANSLATIONS_DIR) continue;
    out.push(...walkFiles(d, re, skipTranslations));
  }
  return out;
}

// ---------- naming ----------

const stripPrefix = (name: string) =>
  name.replace(MD_RE, "").replace(/^(lec(ture)?[-_ ]?)?\d+[-_. ]+/i, "");

export const slugify = (name: string) =>
  stripPrefix(name)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "") || "page";

export function prettify(name: string) {
  return stripPrefix(name)
    .split(/[-_ ]+/)
    .filter(Boolean)
    .map((w) => ACRONYMS[w.toLowerCase()] ?? w[0].toUpperCase() + w.slice(1))
    .join(" ");
}

const isReadme = (file: string) => /^readme\.md$/i.test(path.posix.basename(file));
const isLecture = (dir: string) => /^(lec(ture)?[-_ ]?)?\d+[-_. ]/i.test(dir);

export const contentUrl = (rel: string) =>
  "/content/" + rel.split("/").map(encodeURIComponent).join("/");

// ---------- language-free structure ----------

type CategoryKey = string;

interface Entry {
  slug: string;
  /** Repo-relative English markdown file, or null for an image-only folder page. */
  source: string | null;
  /** Folder the entry belongs to (image-only pages: the image folder). */
  folder: string;
  category: CategoryKey;
  /** Folder whose README names the sidebar group, if this entry is grouped. */
  group?: string;
  groupFallback?: string;
  titleFallback: string;
  overview?: boolean;
}

interface CategoryDef {
  key: CategoryKey;
  title: (lang: Lang) => string;
}

function hasMarkdown(rel: string): boolean {
  return files(rel, MD_RE).length > 0 || subDirs(rel).some(hasMarkdown);
}

function walkFolder(
  rel: string,
  slugBase: string,
  category: CategoryKey,
  group?: { key: string; fallback: string },
): Entry[] {
  const mds = files(rel, MD_RE).sort((a, b) => Number(isReadme(b)) - Number(isReadme(a)));
  const folderTitle = prettify(path.posix.basename(rel));
  const out: Entry[] = mds.map((file) => {
    const base = path.posix.basename(file).replace(MD_RE, "");
    const readme = isReadme(file);
    return {
      slug: readme ? slugBase : `${slugBase}/${slugify(base)}`,
      source: file,
      folder: rel,
      category,
      group: group?.key,
      groupFallback: group?.fallback,
      titleFallback: readme || base.toLowerCase() === "concept" ? folderTitle : prettify(base),
    };
  });
  for (const sub of subDirs(rel)) {
    if (!hasMarkdown(sub)) continue;
    const g = group ?? { key: sub, fallback: prettify(path.posix.basename(sub)) };
    out.push(...walkFolder(sub, `${slugBase}/${slugify(path.posix.basename(sub))}`, category, g));
  }
  return out;
}

// ---------- markdown parsing ----------

const FENCE_RE = /^(```|~~~)[\s\S]*?^\1[^\n]*$/gm;

/** Image/asset references in a markdown file: embedded (![]/<img>) or only linked ([text](img)). */
function refsOf(md: string) {
  const text = md.replace(FENCE_RE, "").replace(/`[^`\n]*`/g, "");
  const embedded: string[] = [];
  const linked: string[] = [];
  const mdLink = /(!?)\[[^\]]*\]\(\s*<?([^)\s>]+)>?(?:\s+["'][^"']*["'])?\s*\)/g;
  for (const m of text.matchAll(mdLink)) (m[1] ? embedded : linked).push(m[2]);
  for (const m of text.matchAll(/<img\b[^>]*?\bsrc\s*=\s*["']([^"']+)["']/gi)) embedded.push(m[1]);
  for (const m of text.matchAll(/<a\b[^>]*?\bhref\s*=\s*["']([^"']+)["']/gi)) linked.push(m[1]);
  return { embedded, linked };
}

/** Resolve a relative reference from a folder to a repo-relative path, or null. */
export function resolveRef(fromDir: string, href: string): string | null {
  if (!href || /^([a-z][a-z0-9+.-]*:|#|\/\/|\/)/i.test(href)) return null;
  let p = href.split("#")[0].split("?")[0];
  try {
    p = decodeURIComponent(p);
  } catch {
    /* keep the raw path */
  }
  if (!p) return null;
  const rel = path.posix.normalize(path.posix.join(fromDir || ".", p)).replace(/\/$/, "");
  if (rel === ".." || rel.startsWith("../")) return null;
  return rel === "." ? "" : rel;
}

/** Map translations/<lang>/<path> back to the English path. */
const canonical = (rel: string) => rel.replace(/^translations\/[^/]+\//, "");

function splitTitle(md: string, fallback: string) {
  const masked = md.replace(FENCE_RE, (m) => m.replace(/#/g, " "));
  const m = masked.match(/^#[ \t]+(.+?)[ \t#]*$/m);
  if (m && m[1].length <= 60) {
    const start = m.index!;
    return {
      title: m[1].trim(),
      body: (md.slice(0, start) + md.slice(start + m[0].length)).trim(),
    };
  }
  return { title: fallback, body: md.trim() };
}

function describe(body: string) {
  const blocks = body.replace(FENCE_RE, "").split(/\n\s*\n/);
  for (const raw of blocks) {
    const b = raw.trim();
    if (!b || /^(#|\||[-*+] |\d+\. |>|<|!\[|```|~~~)/.test(b)) continue;
    // Skip paragraphs that are mostly links (e.g. "Notes: [1.png](…), [2.png](…)").
    if (b.replace(/\[[^\]]*\]\([^)]*\)/g, "").replace(/[^\p{L}]/gu, "").length < 20) continue;
    const text = b
      .replace(/!?\[([^\]]*)\]\([^)]*\)/g, "$1")
      .replace(/<[^>]+>/g, "")
      .replace(/[*_`~]/g, "")
      .replace(/\s+/g, " ")
      .trim();
    if (text.length <= 160) return text;
    return text.slice(0, 157).replace(/\s+\S*$/, "") + "…";
  }
  return "";
}

// ---------- the site model ----------

export interface Figure {
  src: string;
  path: string;
  alt: string;
}

export interface Doc {
  lang: Lang;
  slug: string;
  href: string;
  source: string | null;
  /** Repo-relative folder of the file actually read; markdown links resolve from here. */
  dir: string;
  category: { key: string; title: string };
  group?: string;
  title: string;
  description: string;
  body: string;
  empty: boolean;
  translated: boolean;
  /** Images placed on the page as figures (not already embedded in the body). */
  images: Figure[];
  /** Repo-relative assets the body embeds itself (![]() or <img>). */
  embedded: string[];
  visualizations: { src: string; title: string }[];
}

export interface Category {
  key: string;
  title: string;
  docs: Doc[];
}

interface Structure {
  categories: CategoryDef[];
  entries: Entry[];
  placed: Map<string, Set<string>>;
  assets: Set<string>;
}

let structure: Structure | undefined;

function translationPath(lang: Lang, source: string) {
  return lang === DEFAULT_LANG ? source : join(TRANSLATIONS_DIR, lang, source);
}

function buildStructure(): Structure {
  const categories: CategoryDef[] = [];
  const entries: Entry[] = [];
  const addCategory = (def: CategoryDef) => {
    if (!categories.some((c) => c.key === def.key)) categories.push(def);
  };
  const topicsCat: CategoryDef = { key: "topics", title: (l) => STRINGS[l].topicsTitle };
  const referenceCat: CategoryDef = { key: "reference", title: (l) => STRINGS[l].reference };

  const rootMds = files("", MD_RE);
  const rootReadme = rootMds.find(isReadme);
  const topDirs = subDirs("").filter((d) => d !== TRANSLATIONS_DIR);
  const lectureDirs = topDirs.filter((d) => isLecture(d) && hasMarkdown(d));
  const otherDirs = topDirs.filter((d) => !isLecture(d) && hasMarkdown(d));

  // 1. Topics: the root README as "Overview", then one topic per lecture folder.
  if (rootReadme || lectureDirs.length) addCategory(topicsCat);
  if (rootReadme) {
    entries.push({
      slug: "topics/overview",
      source: rootReadme,
      folder: "",
      category: "topics",
      titleFallback: "Overview",
      overview: true,
    });
  }
  const topSlug = new Map<string, { slug: string; category: string }>();
  for (const dir of lectureDirs) {
    const slugBase = `topics/${slugify(dir)}`;
    topSlug.set(dir, { slug: slugBase, category: "topics" });
    // A lecture with several notes becomes a sidebar group named after its README.
    const many = walkFiles(dir, MD_RE).length > 1;
    entries.push(
      ...walkFolder(dir, slugBase, "topics", many ? { key: dir, fallback: prettify(dir) } : undefined),
    );
  }
  // 2. Any other folder of notes is its own category.
  for (const dir of otherDirs) {
    const key = slugify(dir);
    addCategory({ key, title: () => prettify(dir) });
    topSlug.set(dir, { slug: key, category: key });
    entries.push(...walkFolder(dir, key, key));
  }
  // 3. Other root markdown files are the Reference category.
  for (const file of rootMds.filter((f) => !isReadme(f))) {
    addCategory(referenceCat);
    entries.push({
      slug: `reference/${slugify(file)}`,
      source: file,
      folder: "",
      category: "reference",
      titleFallback: prettify(file),
    });
  }

  const assets = new Set(
    walkFiles("", ASSET_RE).filter((f) => !isIgnored(f)),
  );
  const images = [...assets].filter((f) => IMAGE_RE.test(f));

  // Image placement.
  const placed = new Map<string, Set<string>>();
  const place = (slug: string, img: string) => {
    if (!placed.has(slug)) placed.set(slug, new Set());
    placed.get(slug)!.add(img);
  };
  const referenced = new Set<string>();
  for (const e of entries) {
    if (!e.source) continue;
    for (const lang of LANGS) {
      const file = translationPath(lang, e.source);
      if (!exists(file)) continue;
      const { embedded, linked } = refsOf(read(file));
      const dir = path.posix.dirname(file);
      for (const r of embedded) {
        const rel = resolveRef(dir, r);
        if (rel && assets.has(canonical(rel))) referenced.add(canonical(rel));
      }
      // An image that is only linked ([1.png](…)) is shown as a figure on that page.
      for (const r of linked) {
        const rel = resolveRef(dir, r);
        if (rel && IMAGE_RE.test(rel) && assets.has(canonical(rel))) {
          referenced.add(canonical(rel));
          place(e.slug, canonical(rel));
        }
      }
    }
  }
  // Name match: every word of the image name appears in the note's file name.
  const words = (s: string) =>
    path.posix.basename(s).replace(/\.[^.]+$/, "").toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
  for (const img of images) {
    const iw = words(img).filter((w) => !/^\d+$/.test(w));
    if (!iw.length) continue;
    for (const e of entries) {
      if (!e.source) continue;
      const fw = new Set(words(e.source));
      if (iw.every((w) => fw.has(w))) {
        place(e.slug, img);
        referenced.add(img);
      }
    }
  }
  // Orphans: nearest note in the same folder (README first), else a page for the folder.
  for (const img of images.filter((i) => !referenced.has(i))) {
    const dir = path.posix.dirname(img) === "." ? "" : path.posix.dirname(img);
    const here = entries.filter((e) => e.source && e.folder === dir);
    const target = here.find((e) => e.source && isReadme(e.source)) ?? here[0];
    if (target) {
      place(target.slug, img);
      continue;
    }
    let page = entries.find((e) => !e.source && e.folder === dir);
    if (!page) {
      const top = dir.split("/")[0];
      const parent = topSlug.get(top);
      if (!parent) addCategory(referenceCat);
      const rest = dir.split("/").slice(1).map(slugify);
      page = {
        slug: parent ? [parent.slug, ...rest].join("/") : `reference/${slugify(top)}${rest.length ? "/" + rest.join("/") : ""}`,
        source: null,
        folder: dir,
        category: parent?.category ?? "reference",
        titleFallback: prettify(path.posix.basename(dir)),
      };
      // Keep it next to its category's other pages.
      const lastIdx = entries.map((e) => e.category).lastIndexOf(page.category);
      entries.splice(lastIdx + 1, 0, page);
    }
    place(page.slug, img);
  }

  // Categories in the order: topics, other folders, reference.
  const order = (k: string) => (k === "topics" ? 0 : k === "reference" ? 2 : 1);
  categories.sort((a, b) => order(a.key) - order(b.key));
  entries.sort((a, b) => order(a.category) - order(b.category));
  return { categories, entries, placed, assets };
}

function getStructure() {
  return (structure ??= buildStructure());
}

const sites = new Map<Lang, { categories: Category[]; docs: Doc[] }>();

function buildSite(lang: Lang) {
  const { categories, entries, placed } = getStructure();
  const docs: Doc[] = [];
  for (const e of entries) {
    const cat = categories.find((c) => c.key === e.category)!;
    let raw = "";
    let file: string | null = null;
    let translated = lang === DEFAULT_LANG;
    if (e.source) {
      const t = translationPath(lang, e.source);
      translated = exists(t);
      file = translated ? t : e.source;
      raw = read(file);
    } else {
      translated = true; // nothing to translate on an image-only page
    }
    const split = splitTitle(raw, e.titleFallback);
    const title = e.overview ? STRINGS[lang].overview : split.title;
    const body = split.body;
    const dir = file ? path.posix.dirname(file).replace(/^\.$/, "") : e.folder;
    const embedded = new Set(
      refsOf(body)
        .embedded.map((r) => resolveRef(dir, r))
        .filter((r): r is string => !!r)
        .map(canonical),
    );
    const images = [...(placed.get(e.slug) ?? [])]
      .filter((img) => !embedded.has(img))
      .map((img) => ({ src: contentUrl(img), path: img, alt: prettify(path.posix.basename(img).replace(/\.[^.]+$/, "")) }));
    const visualizations =
      e.source && isReadme(e.source)
        ? files(e.folder, /\.html$/i).map((f) => ({ src: contentUrl(f), title: prettify(path.posix.basename(f).replace(/\.html$/i, "")) }))
        : [];
    docs.push({
      lang,
      slug: e.slug,
      href: docHref(lang, e.slug),
      source: e.source,
      dir,
      category: { key: cat.key, title: cat.title(lang) },
      group: e.group,
      title,
      description: describe(body),
      body,
      empty: !body && !images.length && !visualizations.length,
      translated,
      images,
      embedded: [...embedded],
      visualizations,
    });
  }
  // Group headings use the group README's title in this language.
  const groupTitle = new Map<string, string>();
  for (const e of entries) {
    if (!e.group || groupTitle.has(e.group)) continue;
    const readme = docs.find((d) => d.source && isReadme(d.source) && path.posix.dirname(d.source) === e.group);
    groupTitle.set(e.group, readme?.title ?? e.groupFallback ?? prettify(e.group));
  }
  for (const d of docs) if (d.group) d.group = groupTitle.get(d.group);

  const cats: Category[] = categories
    .map((c) => ({ key: c.key, title: c.title(lang), docs: docs.filter((d) => d.category.key === c.key) }))
    .filter((c) => c.docs.length);
  return { categories: cats, docs: cats.flatMap((c) => c.docs) };
}

export function getSite(lang: Lang) {
  if (!sites.has(lang)) sites.set(lang, buildSite(lang));
  return sites.get(lang)!;
}

export const getDoc = (lang: Lang, slug: string) =>
  getSite(lang).docs.find((d) => d.slug === slug);

/** Repo-relative files served under /content. */
export const listAssets = () => [...getStructure().assets];

/**
 * Rewrite a markdown link for the rendered page.
 * Returns the href to use, or null to render the link as plain text.
 */
export function resolveLink(lang: Lang, fromDir: string, href: string): string | null {
  if (!href) return null;
  if (/^([a-z][a-z0-9+.-]*:|#|\/\/)/i.test(href)) return href;
  if (href.startsWith("/")) return href;
  const rel = resolveRef(fromDir, href);
  if (rel === null) return null;
  const hash = href.includes("#") ? "#" + href.split("#")[1] : "";
  const target = canonical(rel);
  const { entries, assets } = getStructure();
  if (MD_RE.test(target)) {
    const e = entries.find((x) => x.source?.toLowerCase() === target.toLowerCase());
    return e ? docHref(lang, e.slug) + hash : null;
  }
  if (assets.has(target)) return contentUrl(target);
  const folder = target.replace(/\/$/, "");
  const e =
    entries.find((x) => x.source && isReadme(x.source) && path.posix.dirname(x.source) === folder) ??
    entries.find((x) => !x.source && x.folder === folder);
  if (e) return docHref(lang, e.slug) + hash;
  return null;
}

/** Rewrite an image src for the rendered page; null means "don't render it" (ignored image). */
export function resolveSrc(fromDir: string, src: string): string | null {
  const rel = resolveRef(fromDir, src);
  if (rel === null) return src;
  const target = canonical(rel);
  if (isIgnored(target)) return null;
  return getStructure().assets.has(target) ? contentUrl(target) : src;
}

/** Light-weight sidebar/search data for every language. */
export function getNav() {
  return Object.fromEntries(
    LANGS.map((lang) => [
      lang,
      getSite(lang).categories.map((c) => ({
        key: c.key,
        title: c.title,
        docs: c.docs.map((d) => ({ slug: d.slug, href: d.href, title: d.title, group: d.group })),
      })),
    ]),
  ) as Record<Lang, NavCategory[]>;
}

export interface NavCategory {
  key: string;
  title: string;
  docs: { slug: string; href: string; title: string; group?: string }[];
}
