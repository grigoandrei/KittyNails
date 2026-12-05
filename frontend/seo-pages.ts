/** Vite plugin: fills the SEO tags in index.html per language.
 *
 * "/" gets the English tags. The build also writes dist/de/index.html with the
 * German tags, so nginx serves real German meta tags at /de/ and Google sees
 * them without running JavaScript.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { Plugin, ResolvedConfig } from "vite";
import { META } from "./src/i18n/meta.js";

const SITE = "https://kittynailsberlin.de";

const PAGES = {
  en: { lang: "en", ogLocale: "en_GB", url: `${SITE}/`, meta: META.en },
  de: { lang: "de", ogLocale: "de_DE", url: `${SITE}/de/`, meta: META.de },
};

function escapeAttr(value: string): string {
  return value.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
}

function fill(html: string, page: (typeof PAGES)[keyof typeof PAGES]): string {
  return html
    .replaceAll("__LANG__", page.lang)
    .replaceAll("__OG_LOCALE__", page.ogLocale)
    .replaceAll("__URL__", page.url)
    .replaceAll("__TITLE__", escapeAttr(page.meta.title))
    .replaceAll("__DESCRIPTION__", escapeAttr(page.meta.description));
}

export function seoPages(): Plugin {
  let config: ResolvedConfig;
  let template = "";
  return {
    name: "kittynails-seo-pages",
    configResolved(resolved) {
      config = resolved;
    },
    transformIndexHtml: {
      order: "post",
      handler(html) {
        // Keep the built template so writeBundle can make the German copy.
        template = html;
        return fill(html, PAGES.en);
      },
    },
    writeBundle() {
      if (!template) return;
      const dir = join(config.root, config.build.outDir, "de");
      mkdirSync(dir, { recursive: true });
      writeFileSync(join(dir, "index.html"), fill(template, PAGES.de));
    },
  };
}
