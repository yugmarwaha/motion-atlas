// Test-only fixture for rendering the same effect outside the gallery stylesheet.
import type { Item } from "../src/catalog";
import { spec } from "../src/effects/spec";
import type { Timing } from "../src/effects/timing";
import timing from "../src/effects/timing.ts?raw";
import runtime from "../src/effects/runtime.tsx?raw";
import art from "../src/effects/art.tsx?raw";
import patterns from "../src/effects/patterns.tsx?raw";

// One top-level export per declaration. Resolve dependencies recursively so
// snippets never need a project-local import or the rest of the gallery.
const declarations = new Map<string, string>();
for (const source of [timing, runtime, art, patterns]) {
  for (const block of source.split(/(?=^export )/m)) {
    const name = block.match(/^export (?:type|const|function) (\w+)/)?.[1];
    if (name) declarations.set(name, block.trim().slice(7));
  }
}
export function isolatedEffect(item: Item, settings: Timing) {
  const { design, interaction, style } = spec(item);
  const selected = new Set<string>();
  function include(key: string) {
    const declaration = declarations.get(key);
    if (!declaration || selected.has(key)) return;
    selected.add(key);
    for (const token of declaration
      .replace(/\/\*[\s\S]*?\*\/|^\s*\/\/.*/gm, "")
      .replace(/(["'])(?:\\.|(?!\1).)*\1/g, "")
      .match(/\b[A-Za-z_]\w*/g) ?? [])
      include(token);
  }
  include("Surface");
  include(design);
  include(interaction);
  const body = [...declarations]
    .filter(([key]) => selected.has(key))
    .map(([, block]) => block)
    .join("\n\n");
  const component =
    "Motion" +
    item.name
      .replace(/(?:^|[^a-zA-Z0-9]+)([a-zA-Z0-9])/g, (_, letter: string) =>
        letter.toUpperCase(),
      )
      .replace(/[^a-zA-Z0-9]/g, "");
  return `"use client";

// ${item.name} · Requires React and motion (npm install motion).
import * as React from "react";
import { animate, motion, useInView, useReducedMotion } from "motion/react";

const settings: Timing = ${JSON.stringify(settings, null, 2)};

export default function ${component}(props: EffectProps) {
  return (
    <Surface
      render={${design}}
      interaction={${interaction}}
      settings={settings}
      label=${JSON.stringify(item.name)}
      background=${JSON.stringify(style.background)}
      cursor=${JSON.stringify(style.cursor)}
            drag={${style.drag}}
      alternative={${JSON.stringify(style.alternative)}}
      {...props}
    />
  );
}

${body}
`;
}
