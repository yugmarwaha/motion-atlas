import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";

/** Handwritten code and your own words and pictures, in a clean profile. */
export async function content(browser, origin) {
  const context = await browser.newContext({
    viewport: { width: 1440, height: 940 },
    permissions: ["clipboard-read", "clipboard-write"],
  });
  const page = await context.newPage();
  page.setDefaultTimeout(6000);
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const modal = page.locator("dialog");
  const copy = async (label) => {
    await modal.getByRole("button", { name: label, exact: true }).click();
    await page.waitForTimeout(80);
    return page.evaluate(() => navigator.clipboard.readText());
  };

  // The code is the checked-in component until the timing changes.
  await page.goto(origin + "/effects/accordion-expansion");
  const summary = modal.getByText("React + Motion code", { exact: true });
  await summary.click();
  const source = readFileSync("src/snippets/accordion.tsx", "utf8");
  const plain = await copy("Copy code");
  assert.equal(plain, source, "nothing changes before the settings do");
  assert.equal(
    await modal.getByLabel("Accordion expansion code").textContent(),
    plain,
  );
  const easing = modal.locator("select").filter({ hasText: "Ease in-out" });
  await modal.locator("input[type=range]").nth(1).fill("500");
  await easing.selectOption("Spring");
  await modal.locator("code").getByText('type: "spring"').waitFor();
  assert.match(await copy("Copy code"), /transition = \{ type: "spring", /);
  await easing.selectOption("Linear");
  await modal.locator("code").getByText('ease: "linear"').waitFor();
  assert.match(
    await copy("Copy code"),
    /transition = \{ duration: 0\.5, ease: "linear" \} as const;/,
  );
  // A toast enters, stays and leaves within its duration. None of these parts
  // may take the whole of it.
  await page.goto(origin + "/effects/toast-notification");
  await summary.click();
  await modal.getByText(/faster or slower by the same factor/).waitFor();
  assert.match(await copy("Copy code"), /transition = \{ duration: 0\.36, /);
  await modal.locator("input[type=range]").nth(1).fill("1100");
  await modal.locator("code").getByText("duration: 0.18").waitFor();
  assert.match(
    await copy("Copy code"),
    /transition = \{ duration: 0\.18, ease: \[0\.22, 1, 0\.36, 1\] \}/,
  );
  // Scroll position drives this one, and it says that the settings do not.
  await page.goto(origin + "/effects/parallax");
  await summary.click();
  await modal.getByText(/It follows the scroll position/).waitFor();
  // Effects without a component do not offer one.
  await page.goto(origin + "/effects/dock-magnification");
  await modal.getByText("Preview AI prompt").waitFor();
  assert.equal(await summary.count(), 0);
  const offered = await page.evaluate(async () => {
    const { items } = await import("/src/catalog.ts");
    const { hasSnippet } = await import("/src/snippets.ts");
    return items.filter((i) => hasSnippet(i.id)).length;
  });
  assert.equal(offered, readdirSync("src/snippets").length);

  // Every effect on the lists shows your content, and no other effect does.
  const shown = await page.evaluate(async () => {
    const { draw, items, longest, pictured, worded } =
      await import("/tests/content.tsx");
    const short = "Quokka-7",
      long = "Wombats & emus graze on 24 wide meadows".padEnd(longest, "!");
    const picture =
      "data:image/svg+xml," +
      encodeURIComponent(
        '<svg xmlns="http://www.w3.org/2000/svg" width="40" height="30"/>',
      );
    const bare = (text) => text.replace(/\s/g, "");
    const wrong = [];
    for (const text of [short, long]) {
      const seen = new Set(),
        fits = new Set(),
        hung = new Set();
      for (const time of [0, 0.25, 0.5, 0.75, 1]) {
        const host = draw(text, picture, time);
        for (const { id } of items) {
          const box = host.querySelector("#own-" + id);
          if (box.querySelector(`img[src="${picture}"]`)) hung.add(id);
          if (!bare(box.textContent).includes(bare(text))) continue;
          seen.add(id);
          const edge = box.getBoundingClientRect(),
            walk = document.createTreeWalker(box, NodeFilter.SHOW_TEXT),
            range = document.createRange();
          let inside = true;
          while (walk.nextNode()) {
            range.selectNodeContents(walk.currentNode);
            const { left, right } = range.getBoundingClientRect();
            if (left < edge.left - 1 || right > edge.right + 1) inside = false;
          }
          if (inside) fits.add(id);
        }
        host.remove();
      }
      for (const { id } of items) {
        if (seen.has(id) !== worded.has(id))
          wrong.push(`${id} ${seen.has(id) ? "shows" : "hides"} "${text}"`);
        if (hung.has(id) !== pictured.has(id))
          wrong.push(`${id} ${hung.has(id) ? "shows" : "hides"} the picture`);
        // The marquee is wider than its frame on purpose.
        if (seen.has(id) && !fits.has(id) && id !== "marquee")
          wrong.push(`${id} cuts off "${text}"`);
      }
    }
    return wrong;
  });
  assert.deepEqual(shown, []);

  // In the app: every preview and prompt uses the words, also after a reload.
  await page.goto(origin + "/effects/magnetic-button");
  const own = modal.getByRole("group", { name: "Your content" });
  const words = own.getByLabel("Text", { exact: true });
  const preview = modal.getByLabel("Magnetic button preview");
  await words.fill('Say "hi" 👋');
  await preview.getByText('Say "hi" 👋').waitFor();
  assert.match(
    await copy("Copy AI prompt"),
    /Use the text "Say \\"hi\\" 👋" and fit its size to the space\./,
  );
  assert.equal(await own.getByText("Choose picture").count(), 0);
  await page.reload();
  await preview.getByText('Say "hi" 👋').waitFor();
  await page.keyboard.press("Escape");
  const card = page.locator("article").filter({ hasText: "Text scramble" });
  await card.scrollIntoViewIfNeeded();
  await card.locator(".quick").click();
  await page.waitForTimeout(80);
  assert.match(
    await page.evaluate(() => navigator.clipboard.readText()),
    /Use the text "Say/,
  );
  await page.goto(origin + "/effects/magnetic-button");
  await own.getByText("Use the sample again").click();
  await preview.getByText("Hover me").waitFor();
  assert.doesNotMatch(await copy("Copy AI prompt"), /Use the text/);
  // A damaged saved value must not break the gallery.
  await page.evaluate(() => localStorage.setItem("content-text", '{"a":1}'));
  await page.reload();
  await preview.getByText("Hover me").waitFor();

  // Pictures: a real one, one that is not a picture, and back to the sample.
  await page.goto(origin + "/effects/image-reveal");
  const image = modal.getByLabel("Image reveal preview").locator("img");
  const file = own.locator("input[type=file]");
  await file.setInputFiles("public/cards/magnetic-button.jpg");
  await image.first().waitFor();
  assert.ok(await image.first().evaluate((el) => el.naturalWidth > 0));
  await file.setInputFiles({
    name: "broken.png",
    mimeType: "image/png",
    buffer: Buffer.from("not a picture"),
  });
  await own.getByRole("alert").waitFor();
  assert.equal(await image.count(), 1);
  await own.getByText("Use the sample again").click();
  assert.equal(await image.count(), 0);

  // Effects with neither do not offer the controls.
  await page.goto(origin + "/effects/dock-magnification");
  await modal.getByText("Preview AI prompt").waitFor();
  assert.equal(await own.count(), 0);
  assert.deepEqual(errors, []);
  await context.close();
  console.log("Code and own content checked in every effect.");
}
