import { defineConfig, type Plugin } from "vitest/config";
import { resolve } from "node:path";

const root = import.meta.dirname;
const KEEP = "___keep___";

function keepDirectoryLinks(): Plugin {
  return {
    name: "keep-directory-links",
    transformIndexHtml: {
      order: "pre",
      handler(html) {
        return html.replace(
          /\b(href)="(\/(?!src\/|favicon\.svg|assets\/)[^"]*)"/g,
          (_match, attr: string, url: string) => `${attr}="${KEEP}${url}"`,
        );
      },
    },
    closeBundle() {
      // Restored in the post transform below; this is a safety net for emitted HTML.
    },
  };
}

function restoreDirectoryLinks(): Plugin {
  return {
    name: "restore-directory-links",
    transformIndexHtml: {
      order: "post",
      handler(html) {
        return html.replaceAll(KEEP, "");
      },
    },
  };
}

export default defineConfig({
  base: "/",
  appType: "mpa",
  plugins: [keepDirectoryLinks(), restoreDirectoryLinks()],
  build: {
    rollupOptions: {
      input: {
        main: resolve(root, "index.html"),
        freelancer: resolve(root, "freelancer-stundensatz-rechner/index.html"),
        kleinunternehmer: resolve(root, "kleinunternehmer-grenze-rechner/index.html"),
        netto: resolve(root, "netto-rechner-selbststaendige/index.html"),
        tagessatz: resolve(root, "tagessatz-rechner/index.html"),
        impressum: resolve(root, "impressum/index.html"),
        datenschutz: resolve(root, "datenschutz/index.html"),
        haftung: resolve(root, "haftungsausschluss/index.html"),
        krankenversicherung: resolve(root, "krankenversicherung-rechner-selbststaendige/index.html"),
        erechnung: resolve(root, "e-rechnung-pflicht-check/index.html"),
        notFound: resolve(root, "404.html"),
      },
    },
  },
  test: {
    environment: "node",
    include: ["tests/**/*.test.ts"],
  },
});
