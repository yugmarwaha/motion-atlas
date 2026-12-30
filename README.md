# Motion Atlas

[**Live demo on Vercel**](https://motion-atlas-rust.vercel.app/)

A React and TypeScript gallery of 166 motion patterns in 17 categories. Search, playback and favorites work locally without a backend, token or account.

## Local development

Use Node 22.18+ and npm. Run `npm ci` and `npm run dev` to start [Motion Atlas](http://127.0.0.1:5173/). Run `npm run build` to type-check and produce the static site in `dist`.

## Using an effect

Interact with a card or focus it and press Enter or Space. The sparkle icon copies an AI prompt with the default settings. Open an effect to customize its timing, easing and intensity. Preview AI prompt shows the exact text that Copy AI prompt sends to the clipboard.

Hover, click and automatic effects also have an exit duration and a delay, and staggered ones have a stagger control. Preview reduced motion shows what the effect does for people who ask for less movement, without changing a system setting, and the prompt includes that alternative. The performance line lists what the effect changes on every frame and whether that costs layout or paint work.

Easings is a library of curves and springs. Each one plays on its own card and copies as cubic-bezier, linear(), a Motion transition or GSAP options. The Easing menu of every effect lists the same curves.

Use the circular arrow beside the timeline to return to direct interaction. Every effect, category and search has its own address, so Back, new tabs and bookmarks work. Share links store only the settings you changed in the query string, and Compare and the Laboratory have share links too. Copy embed gives you an iframe of the live effect. Older hash links still open. Collections, presets, favorites and preferences stay in local storage. Saved items renames, deletes, exports and imports them.

Choose React + Motion, CSS, GSAP, Tailwind or Vue in the stack picker. Every copied prompt then describes how to build the effect in that stack, with the exact timing in its syntax. Search understands common synonyms such as modal, throbber or sidebar, and the tags in an effect open related searches.

The 34 most popular effects also have React + Motion code: one short component written by hand. Open it below the prompt. It keeps its own timing until you change the duration or easing. In automatic effects the duration covers the whole effect, so the code scales its own duration by the same factor.

Your content, below the settings, puts your own text or picture into the previews that can show them, and your text into the prompts. The text stays in local storage and the picture in memory until you reload. Neither leaves the browser.

Scroll effects and page transitions also have a native version, such as Native scroll-driven CSS or Native View Transitions, below their prompt. The frame runs a complete HTML document without any library, and Copy HTML gives you exactly that document. Page transitions use your duration and easing. Browsers without the feature show a still or instant fallback and say so.

The Laboratory combines tracks. Select an effect row to edit it, check its box to include it, then scrub or play the timeline. Use Custom easing for draggable Bézier handles. Compare uses three configurable tracks with one shared clock. Press ? for shortcuts.

## Agents

The build writes [llms.txt](https://motion-atlas-rust.vercel.app/llms.txt), llms-full.txt and a Markdown page for every effect, such as /effects/magnetic-button.md, with its prompt and code. [mcp](mcp/README.md) is a small read-only MCP server that searches the effects and returns prompts and snippets. It runs locally over stdio. [skills/motion-atlas](skills/motion-atlas/SKILL.md) teaches an agent to choose and apply an effect.

## Vercel

Import the project root into Vercel. The checked-in vercel.json selects Vite, the npm build script and the dist output directory. The rewrite in vercel.json sends unknown paths to the app. The build also writes one HTML file per effect, category and page, because link previews are read without JavaScript, plus sitemap.xml and robots.txt. If the site moves to another domain, change `site` in src/routes.ts and the addresses in index.html. No environment variables or server functions are needed. The browser tests run separately from the hosting build.

## Verification

With Google Chrome installed and the development server running, run `npm run lint`, `npm run build` and `npm test`. The Playwright suite checks the app and production bundle. The test-only verification fixture checks prompt parameters and writes each isolated effect to the ignored .qa directory, strictly type-checks it and builds the snippets in a separate Vite app. It compares browser screenshots against a separate build of the previews at five positions per pattern and checks the live triggers. Screenshots are saved under /tmp. See AGENTS.md for the review workflow.

## Adding a pattern

Add a row in src/catalog.ts, an exported React function in src/effects/patterns.tsx, a description of its elements, sizes and motion in src/prompts.ts, tags in src/search.ts, a reduced motion alternative in src/effects/reduced.ts, the properties it animates in src/cost.ts and, when needed, a trigger or design mapping in src/effects/spec.ts. Keep shared declarations as named top-level exports so the isolated visual tests can resolve their dependencies. A scroll effect or page transition also needs a native document in src/native, which has to work on its own, without the feature and with reduced motion. Run `npm run cards -- <id>` with the development server running to render its share image into public/cards. For a snippet, add a component that reads well on its own to src/snippets/<id>.tsx, with its timing in one `const transition = { duration: …, ease: … } as const;` line, and an interaction check in tests/snippets.mjs. If the effect shows words or a picture, let it take your own with `Wording` or `Landscape` and list it in src/content.ts. Update the registry count assertions and verify the output in isolation.
