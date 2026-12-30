import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { runnerImport, type Plugin } from "vite";
import type { Route } from "../src/routes";

const escape = (text: string) =>
  text
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;");

function withMeta(
  site: string,
  html: string,
  meta: { title: string; description: string; path: string; image: string },
) {
  const values: [RegExp, string][] = [
    [/(<title>)[^<]*/, meta.title],
    [/(<meta\s+name="description"\s+content=")[^"]*/, meta.description],
    [/(<meta\s+property="og:title"\s+content=")[^"]*/, meta.title],
    [/(<meta\s+property="og:description"\s+content=")[^"]*/, meta.description],
    [/(<meta\s+property="og:url"\s+content=")[^"]*/, site + meta.path],
    [
      /(<meta\s+property="og:image"\s+content=")[^"]*/,
      `${site}/cards/${meta.image}.jpg`,
    ],
    [/(<meta\s+property="og:image:alt"\s+content=")[^"]*/, meta.title],
    [/(<link\s+rel="canonical"\s+href=")[^"]*/, site + meta.path],
  ];
  return values.reduce((text, [pattern, value]) => {
    if (!pattern.test(text)) throw Error(`index.html has no ${pattern}`);
    return text.replace(pattern, (_, start) => start + escape(value));
  }, html);
}

/**
 * Link previews are read without running JavaScript, so every address that can
 * be shared gets its own copy of index.html with its own title and image.
 */
export function pages(): Plugin {
  let output = "";
  return {
    name: "motion-atlas-pages",
    apply: "build",
    configResolved(config) {
      output = config.build.outDir;
    },
    async closeBundle() {
      const load = async <T>(file: string) =>
        (await runnerImport<T>(join(import.meta.dirname, "../src", file)))
          .module;
      const { categories, items } =
        await load<typeof import("../src/catalog")>("catalog.ts");
      const { describe, effectPath, home, pagePath, paths, site, slug } =
        await load<typeof import("../src/routes")>("routes.ts");
      const html = readFileSync(join(output, "index.html"), "utf8");
      const write = (route: Route, path: string, image = "motion-atlas") => {
        const file = join(output, path, "index.html");
        mkdirSync(dirname(file), { recursive: true });
        writeFileSync(
          file,
          withMeta(site, html, { ...describe(route), path, image }),
        );
      };
      for (const item of items)
        write(
          { ...home, detail: { id: item.id, o: null! } },
          effectPath(item),
          slug(item.name),
        );
      const sections = [
        ...categories.map((cat) => ({ ...home, cat })),
        ...Object.keys(paths).map((page) => ({ ...home, page })),
      ];
      for (const route of sections) write(route, pagePath(route));
      const addresses = [
        ...sections.slice(0, categories.length + 6).map(pagePath),
        ...items.map((item) => effectPath(item)),
      ];
      writeFileSync(
        join(output, "sitemap.xml"),
        '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
          addresses
            .map((path) => `<url><loc>${site}${path}</loc></url>`)
            .join("\n") +
          "\n</urlset>\n",
      );
      const { files } = await load<typeof import("./agent-files")>(
        "../tools/agent-files.ts",
      );
      for (const [path, text] of Object.entries(files)) {
        mkdirSync(dirname(join(output, path)), { recursive: true });
        writeFileSync(join(output, path), text);
      }
      writeFileSync(
        join(output, "robots.txt"),
        `User-agent: *\nAllow: /\nSitemap: ${site}/sitemap.xml\n`,
      );
    },
  };
}
