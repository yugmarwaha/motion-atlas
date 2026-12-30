import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { closest, findEffect, summary } from "../src/agents";
import { categories, items, type Item } from "../src/catalog";
import { promptFor } from "../src/prompts";
import { search } from "../src/search";
import { easings, initial, type Settings } from "../src/settings";
import { hasSnippet, isTimed, snippetFor } from "../src/snippets";
import { stacks } from "../src/stacks";
import { version } from "./package.json";

const server = new McpServer(
  { name: "motion-atlas", version },
  {
    instructions:
      "Motion Atlas is a library of interface motion patterns. Search with the person's own words, then get the prompt for their stack or, for React + Motion, the snippet.",
  },
);
const annotations = { readOnlyHint: true, openWorldHint: false };
const reply = (text: string, isError = false) => ({
  content: [{ type: "text" as const, text }],
  isError,
});

const effect = z
  .string()
  .min(1)
  .max(200)
  .describe('Name or address of the effect, such as "magnetic-button"');
const ms = z.number().min(0).max(4000).optional();
const above = z.number().positive().max(4000).optional();
const timing = {
  duration: z
    .number()
    .min(100)
    .max(4000)
    .optional()
    .describe(
      "Milliseconds. Covers the whole effect when its trigger is Auto, otherwise one movement",
    ),
  easing: z
    .enum(easings as [string, ...string[]])
    .optional()
    .describe("Custom needs a curve"),
  curve: z
    .array(z.number())
    .length(4)
    .refine(([x, , u]) => x >= 0 && x <= 1 && u >= 0 && u <= 1, {
      message: "x1 and x2 must be between 0 and 1",
    })
    .optional()
    .describe("cubic-bezier values x1, y1, x2, y2. Selects Custom easing"),
  stiffness: above.describe("Spring only"),
  damping: above.describe("Spring only"),
  mass: above.describe("Spring only"),
};

/** Runs with the effect and its settings, or answers with the closest names. */
async function withEffect(
  name: string,
  { curve, easing, ...rest }: Partial<Settings>,
  run: (
    item: Item,
    o: Settings,
    given: Partial<Settings>,
  ) => string | Promise<string>,
) {
  const item = findEffect(name);
  if (!item) {
    const near = closest(name);
    return reply(
      `There is no effect called "${name}". ` +
        (near.length
          ? `Closest: ${near.join(", ")}.`
          : "Use search_effects to find one."),
      true,
    );
  }
  const given: Partial<Settings> = Object.fromEntries(
    Object.entries({
      ...rest,
      curve,
      easing: easing ?? (curve && "Custom"),
    }).filter(([, value]) => value != null),
  );
  return reply(await run(item, { ...initial(item), ...given }, given));
}

server.registerTool(
  "search_effects",
  {
    title: "Search effects",
    description:
      "Find interface motion patterns by name, by what they are used on, or by a description of the movement. Returns the best matches first.",
    inputSchema: {
      query: z
        .string()
        .max(300)
        .describe('Such as "modal" or "cards move away when I hover one"'),
      category: z.enum(categories as [string, ...string[]]).optional(),
      snippetOnly: z
        .boolean()
        .optional()
        .describe("Only effects that have a React + Motion component"),
      limit: z.number().int().min(1).max(50).default(8),
    },
    annotations,
  },
  ({ query, category, snippetOnly, limit }) => {
    const pool = items.filter(
      (i) =>
        (!category || i.category === category) &&
        (!snippetOnly || hasSnippet(i.id)),
    );
    const found = search(pool, query).map(({ i }) => i);
    return reply(
      JSON.stringify(
        { total: found.length, effects: found.slice(0, limit).map(summary) },
        null,
        2,
      ),
    );
  },
);

server.registerTool(
  "get_prompt",
  {
    title: "Get prompt",
    description:
      "Get exact instructions for building one effect in a stack: sizes, distances, timing, trigger, rendering cost and the reduced motion alternative. Settings you leave out keep the effect's own values.",
    inputSchema: {
      effect,
      stack: z.enum(stacks).default(stacks[0]),
      ...timing,
      intensity: above.describe("Percent of the normal distance or strength"),
      exit: ms.describe("Milliseconds for the way back. 0 uses the duration"),
      delay: ms.describe("Milliseconds before entering"),
      stagger: ms.describe("Percent of the normal gap between items"),
      text: z.string().max(40).optional().describe("Your own words to animate"),
    },
    annotations,
  },
  ({ effect, stack, text, ...settings }) =>
    withEffect(effect, settings, (item, o) => promptFor(item, o, stack, text)),
);

server.registerTool(
  "get_snippet",
  {
    title: "Get snippet",
    description:
      "Get a complete React + Motion component for one effect, as TypeScript. It keeps its own timing, which is per movement, unless you pass a duration or easing. Only effects with hasSnippet have one. Use get_prompt for the others and for other stacks.",
    inputSchema: { effect, ...timing },
    annotations,
  },
  ({ effect, ...settings }) => {
    const item = findEffect(effect);
    if (item && !hasSnippet(item.id))
      return reply(
        `${item.name} has no snippet. Use get_prompt for its instructions.`,
        true,
      );
    return withEffect(effect, settings, async (item, _, given) => {
      const source = await snippetFor(item.id, given);
      return isTimed(source)
        ? source
        : `// The scroll position drives this effect, so timing settings do not apply.\n${source}`;
    });
  },
);

await server.connect(new StdioServerTransport());
