import { describe, expect, it } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

const html = readFileSync("docs/index.html", "utf8");
const css = readFileSync("docs/styles.css", "utf8");
const sitemap = readFileSync("docs/sitemap.xml", "utf8");
const canonical = "https://ceo.loptrlab.com/narrative-provenance/";

describe("public documentation", () => {
  it("uses the same canonical destination in page metadata and sitemap", () => {
    expect(html.match(/rel="canonical"/g)).toHaveLength(1);
    expect(html).toContain('rel="canonical" href="' + canonical + '"');
    expect(html).toContain('property="og:url" content="' + canonical + '"');
    expect(html).toContain('"url": "' + canonical + '"');
    expect(sitemap).toContain("<loc>" + canonical + "</loc>");
    expect(html).not.toContain("https://ibloud.github.io/narrative-provenance/");
  });

  it("keeps one versioned documentation stylesheet and valid local assets/anchors", () => {
    const styles = [...html.matchAll(/<link rel="stylesheet" href="([^"]+)"/g)];
    expect(styles).toHaveLength(1);
    const stylesheet = styles[0]?.[1] ?? "";
    expect(stylesheet).toMatch(/^styles\.css\?v=/);
    expect(existsSync(resolve("docs", stylesheet.split("?")[0]))).toBe(true);
    const fragments = [...html.matchAll(/href="#([^"]+)"/g)];
    for (const [, fragment] of fragments) expect(html).toContain('id="' + fragment + '"');
    for (const [, asset] of html.matchAll(/<img[^>]+src="([^"]+)"/g)) {
      expect(existsSync(resolve("docs", asset))).toBe(true);
    }
  });

  it("maintains the shared editorial scale and does not hide mobile primary links", () => {
    expect(css).toContain("--reading-size: 1.25rem;");
    expect(css).toContain("--reading-leading: 1.7;");
    expect(css).toContain("a:focus-visible { outline:");
    expect(css).not.toContain("nav a:not(:last-child)");
    const nav = html.match(/<nav aria-label="Primary navigation">([\s\S]*?)<\/nav>/)?.[1];
    expect(nav).toContain('href="#how-it-works"');
    expect(nav).toContain('href="#privacy"');
    expect(nav).toContain('href="https://github.com/ibloud/narrative-provenance"');
  });
});
