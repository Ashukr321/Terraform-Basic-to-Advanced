// @vitest-environment node
import { describe, expect, it, vi } from "vitest";
import {
  getDoc,
  getSite,
  listAssets,
  resolveLink,
  isIgnored,
} from "@/lib/content";
import { LANGS } from "@/lib/i18n";
import fs from "node:fs";
import path from "node:path";
import os from "node:os";

const ROOT = path.resolve(process.cwd(), "..");
const SKIP = new Set(["website", "node_modules", ".git", ".claude"]);

function repoImages(dir = ""): string[] {
  return fs.readdirSync(path.join(ROOT, dir), { withFileTypes: true }).flatMap((d) => {
    const rel = dir ? `${dir}/${d.name}` : d.name;
    if (d.isDirectory()) return SKIP.has(d.name) || d.name.startsWith(".") ? [] : repoImages(rel);
    return /\.(svg|png|jpe?g|webp|gif)$/i.test(d.name) ? [rel] : [];
  });
}

describe.each(LANGS)("content (%s)", (lang) => {
  const { docs, categories } = getSite(lang);

  it("has docs and categories", () => {
    expect(docs.length).toBeGreaterThan(0);
    expect(categories.length).toBeGreaterThan(0);
  });

  it("has unique, URL-safe slugs and a title on every doc", () => {
    const slugs = docs.map((d) => d.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const d of docs) {
      expect(d.slug).toMatch(/^[a-z0-9-]+(\/[a-z0-9-]+)*$/);
      expect(d.title.trim()).not.toBe("");
    }
  });

  it("shows no lecture numbers in titles", () => {
    expect(docs.filter((d) => /\blec(ture)?[- ]?\d/i.test(d.title))).toEqual([]);
  });

  it("never titles a doc 'Concept'", () => {
    expect(docs.filter((d) => d.title.toLowerCase() === "concept")).toEqual([]);
  });

});

it("shows every repo image on at least one page (in a body or as a figure)", () => {
  const shown = new Set(
    LANGS.flatMap((l) => getSite(l).docs.flatMap((d) => [...d.embedded, ...d.images.map((i) => i.path)])),
  );
  const missing = repoImages().filter((img) => !isIgnored(img) && !shown.has(img));
  expect(missing).toEqual([]);
});

describe("image-only folders", () => {
  it("get their own page", async () => {
    // A throwaway notes repo: one note plus a folder that holds only a diagram.
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "notes-"));
    fs.writeFileSync(path.join(tmp, "README.md"), "# Notes\n\nSome overview text for the fixture repo.");
    fs.mkdirSync(path.join(tmp, "diagrams"));
    fs.writeFileSync(path.join(tmp, "diagrams", "flow chart.svg"), "<svg xmlns='http://www.w3.org/2000/svg'/>");
    vi.resetModules();
    vi.stubEnv("CONTENT_DIR", tmp);
    try {
      const fresh = await import("@/lib/content");
      const page = fresh.getSite("en").docs.find((d) => d.images.some((i) => i.path === "diagrams/flow chart.svg"));
      expect(page?.slug).toBe("reference/diagrams");
      expect(page?.source).toBeNull();
      expect(page?.images[0].src).toBe("/content/diagrams/flow%20chart.svg");
    } finally {
      vi.unstubAllEnvs();
      vi.resetModules();
      fs.rmSync(tmp, { recursive: true, force: true });
    }
  });
});

describe("content links and routes", () => {
  it("maps a lecture README to its folder URL", () => {
    expect(resolveLink("en", "", "Lec-01-What-is-Terraform/README.md")).toBe(
      "/topics/what-is-terraform",
    );
    expect(resolveLink("hi", "translations/hi", "Lec-01-What-is-Terraform/README.md")).toBe(
      "/hi/topics/what-is-terraform",
    );
  });

  it("renders a link to a missing note as plain text", () => {
    expect(resolveLink("en", "", "does-not-exist.md")).toBeNull();
    expect(getDoc("en", "no/such/page")).toBeUndefined();
  });

  it("has the same pages in every language", () => {
    const en = getSite("en").docs.map((d) => d.slug);
    for (const lang of LANGS) expect(getSite(lang).docs.map((d) => d.slug)).toEqual(en);
  });

  it("uses the Hindi and Hinglish translations", () => {
    expect(getDoc("hi", "topics/what-is-terraform")?.translated).toBe(true);
    expect(getDoc("hinglish", "topics/what-is-terraform")?.title).toMatch(/kya hai/);
  });

  it("never shows or serves the whiteboard photos", () => {
    expect(listAssets().filter((a) => /^resources\/\d\.png$/.test(a))).toEqual([]);
    for (const lang of LANGS) expect(getSite(lang).docs.flatMap((d) => d.images)).toEqual([]);
  });

  it("never serves files from website/, .git or .claude", () => {
    const bad = listAssets().filter((a) => /^(website|\.git|\.claude|node_modules)\//.test(a));
    expect(bad).toEqual([]);
  });
});
