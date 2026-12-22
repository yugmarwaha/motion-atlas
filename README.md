# Motion Atlas

A React and TypeScript gallery of 152 motion patterns in 14 categories. Search, playback and favorites work locally without a backend, token or account.

## Local development

Use Node 22.18+ and npm. Run `npm ci` and `npm run dev` to start [Motion Atlas](http://127.0.0.1:5173/). Run `npm run build` to type-check and produce the static site in `dist`.

## Using an effect

Interact with a card or focus it and press Enter or Space. The code icon copies a standalone TSX component with the card defaults. Open its title or corner arrow for controls, then switch to Code to review or download the customized file. Install the sole dependency beyond React with `npm install motion` in the receiving React project. Each file contains a default export, typed props, CSS styles and Motion playback. No gallery stylesheet, API or remote media is required.

For example, a downloaded magnetic button supports a custom label and activation handler.

```tsx
import MotionMagneticButton from "./MotionMagneticButton"

export function Demo({ onOpen }: { onOpen: () => void }) {
  return (
    <MotionMagneticButton label="Open project" onActivate={onOpen}
      style={{ maxWidth: 380 }} timing={{ duration: 420 }}>
      Open project
    </MotionMagneticButton>
  )
}
```

Each exported component contains its responsive demonstration surface. Set the width through `style` or `className`, or provide `progress` between 0 and 1 to drive the timeline externally. The visual examples illustrate interaction patterns. A host application supplies actual workflows like submitting a form, deleting a row or navigating. The SVG noise wipe uses a displacement filter. The 3D previews use CSS perspective and transforms.

Use the circular arrow beside the timeline to return to direct interaction. Share links store settings in the URL fragment. Collections, presets, favorites and preferences stay in local storage.

The Laboratory combines tracks. Select an effect row to edit it, check its box to include it, then scrub or play the timeline. Use Custom easing for draggable Bézier handles. Compare uses three configurable tracks with one shared clock. Press ? for shortcuts.

## Vercel

Import the project root into Vercel. The checked-in vercel.json selects Vite, the npm build script and the dist output directory. Hash links work without routing rules. No environment variables or server functions are needed. The browser tests run separately from the hosting build.

## Verification

With Google Chrome installed and the development server running, run `npm run lint`, `npm run build` and `npm test`. The Playwright suite checks the app and production bundle. The verification fixture writes each generated file to the ignored .qa directory, strictly type-checks it and builds the snippets in a separate Vite app. It compares browser screenshots against a separate build of the previews at five positions per pattern and checks the live triggers. Screenshots are saved under /tmp. See AGENTS.md for the review workflow.

## Adding a pattern

Add a row in src/catalog.ts, an exported React function in src/effects/patterns.tsx and, when needed, a trigger or design mapping in src/effects/index.tsx. Keep shared declarations as named top-level exports in the effects modules so src/export.ts can resolve the snippet dependencies. Update the registry count assertions and verify the output in isolation.
