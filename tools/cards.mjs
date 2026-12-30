// Renders one share image per effect into public/cards. Run it with the dev
// server listening, and pass effect ids to refresh only those.
import { mkdirSync } from "node:fs";
import { chromium } from "playwright";

const origin = "http://127.0.0.1:5173";
mkdirSync("public/cards", { recursive: true });
const browser = await chromium.launch({ channel: "chrome" });
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await page.goto(origin);
const effects = await page.evaluate(async () => {
  const { items } = await import("/src/catalog.ts");
  const { slug } = await import("/src/routes.ts");
  return items.map((i) => ({ id: i.id, file: slug(i.name) }));
});
const wanted = process.argv.slice(2);
const list = [{ id: "", file: "motion-atlas" }, ...effects].filter(
  ({ id }) => !wanted.length || !id || wanted.includes(id),
);
for (const { id, file } of list) {
  await page.goto(`${origin}/tools/card.html?id=${id}`);
  await page.locator(".share-card h1").waitFor();
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(60);
  await page.screenshot({
    path: `public/cards/${file}.jpg`,
    type: "jpeg",
    quality: 76,
  });
}
await browser.close();
console.log(`Wrote ${list.length} share cards.`);
