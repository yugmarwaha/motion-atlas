import { items, type Item } from "./catalog";
import { promptFor } from "./prompts";
import { effectPath, site, slug } from "./routes";
import { search, tagsFor } from "./search";
import { initial } from "./settings";
import { hasSnippet, snippetFor } from "./snippets";

/** An effect by its name, address or id, in any letter case. */
export function findEffect(text: string): Item | undefined {
  const wanted = slug(text.replace(/^.*\/effects\/|[?#].*$|\.md$/g, ""));
  return items.find((i) => slug(i.name) === wanted || slug(i.id) === wanted);
}
/** The closest names, for an effect that does not exist. */
export const closest = (text: string) =>
  search(items, text)
    .slice(0, 3)
    .map(({ i }) => i.name);

export const summary = (i: Item) => ({
  effect: slug(i.name),
  name: i.name,
  description: i.info + ".",
  useFor: i.use,
  category: i.category,
  trigger: i.trigger,
  tags: tagsFor(i),
  hasSnippet: hasSnippet(i.id),
  url: site + effectPath(i),
});

/** Everything about one effect with its starting settings, as Markdown. */
export async function effectPage(i: Item) {
  const o = initial(i);
  const code = hasSnippet(i.id) ? await snippetFor(i.id) : "";
  return [
    `# ${i.name}`,
    `${i.info}. Also called ${i.aliases}.`,
    [
      `- Category: ${i.category}`,
      `- Trigger: ${i.trigger}`,
      `- Use for: ${i.use}`,
      `- Live demo: ${site}${effectPath(i)}`,
    ].join("\n"),
    "## Prompt",
    promptFor(i, o),
    ...(code
      ? [
          "## React + Motion",
          "A complete component to start from. Its timing is for each separate movement, so it can differ from the prompt.",
          "```tsx\n" + code.trim() + "\n```",
        ]
      : []),
  ].join("\n\n");
}
