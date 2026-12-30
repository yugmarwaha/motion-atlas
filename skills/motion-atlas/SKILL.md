---
name: motion-atlas
description: Find and build interface motion from the Motion Atlas library. Use when someone asks for an animation, transition, hover or scroll effect, micro-interaction, loader, or for motion that feels better, or describes a movement without knowing its name.
---

# Motion Atlas

Motion Atlas describes interface motion patterns precisely enough to build them without guessing: sizes, distances, timing, easing, trigger, rendering cost and a reduced motion alternative.

## Find the effect

1. If the `motion-atlas` MCP server is connected, call `search_effects` with the person's own words. It understands descriptions such as "cards move away when I hover one".
2. Otherwise read https://motion-atlas-rust.vercel.app/llms.txt, which lists every effect with one sentence, and open the Markdown page of the best match.
3. If two effects fit, name both with their live demo links and say how they differ. Pick one yourself when the request is clear.

## Build it

1. Check which animation library the project already uses. Do not add Motion or GSAP to a project that has another way to animate.
2. Get the instructions with `get_prompt` and that stack: React + Motion, CSS, GSAP, Tailwind or Vue. The Markdown pages contain the React + Motion version.
3. For React + Motion, call `get_snippet` when `hasSnippet` is true. It returns a complete component with plain inline styles. Replace the sample content and the styles with the project's own components and tokens, and keep the motion, the ARIA attributes and the keyboard handling.
4. Follow the numbers. Change the duration or easing only when the person asks or the project has motion tokens.

## Before you finish

- Reduced motion: build the alternative the prompt describes. Do not only remove the animation when it carries meaning.
- Interrupt it: hover, click or press twice quickly. It must continue from where it is instead of jumping.
- Keyboard and touch: everything a pointer can start must also work with focus, Enter or Space, and a tap.
- Animate transform and opacity where the prompt says so, and do not move the hit area out from under the pointer.
