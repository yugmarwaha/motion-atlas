import { readFileSync } from "node:fs";
import { effectPage } from "../src/agents";
import { categories, items } from "../src/catalog";
import { site, slug } from "../src/routes";
import { hasSnippet } from "../src/snippets";

const skill = "skills/motion-atlas/SKILL.md";
const pages = await Promise.all(items.map(effectPage));
const intro = `# Motion Atlas

> ${items.length} interface motion patterns, each with a live demo and an exact implementation prompt: sizes, distances, timing, easing, trigger and a reduced motion alternative. ${items.filter((i) => hasSnippet(i.id)).length} of them also have a complete React + Motion component.`;

/**
 * Plain text for agents, by its path in the build. Collected while this module
 * loads, because the snippets cannot be read after the build step closes it.
 */
export const files: Record<string, string> = {
  "llms.txt":
    [
      intro,
      `Every effect has a Markdown version at ${site}/effects/<name>.md. Effects marked "code" include the component.`,
      ...categories.map((category) =>
        [
          `## ${category}\n`,
          ...items
            .filter((i) => i.category === category)
            .map(
              (i) =>
                `- [${i.name}](${site}/effects/${slug(i.name)}.md): ${i.info}.${hasSnippet(i.id) ? " (code)" : ""}`,
            ),
        ].join("\n"),
      ),
      `## Optional\n\n- [All effects in one file](${site}/llms-full.txt)\n- [Agent skill](${site}/${skill}): How to choose and apply an effect.`,
    ].join("\n\n") + "\n",
  "llms-full.txt": [intro, ...pages].join("\n\n---\n\n") + "\n",
  [skill]: readFileSync(skill, "utf8"),
  ...Object.fromEntries(
    items.map((i, n) => [`effects/${slug(i.name)}.md`, pages[n] + "\n"]),
  ),
};
