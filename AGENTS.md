# Motion Atlas verification

Run npm run dev locally and inspect the browser at desktop, tablet and phone widths. Run npm run lint, npm run build and then npm test with the dev server listening on 127.0.0.1:5173. Use a temporary Chrome profile.

- Keep a single React implementation for preview and export. Never substitute Canvas, remote artwork, screenshots or a separate approximation.
- Exercise every effect through its assigned trigger. Include keyboard, rapid changes, touch, reduced motion, offscreen suspension, fullscreen, clipping, overlap and hit areas.
- Independently compile all exported TSX files with strict checks. Render them outside the app stylesheet. Compare pixels against the corresponding preview at the beginning, quarter points, midpoint and end. Inspect the screenshot sheet. A changing pixel count alone is insufficient.
- Verify clipboard output, parameter values, prompts, bookmarks, links and persisted preferences. Measure frame intervals. Report browser and device limitations.
- Add regression coverage with each new pattern. Never mark a placeholder or broken demonstration complete.
