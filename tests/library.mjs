import assert from "node:assert/strict";
import { readFileSync, writeFileSync } from "node:fs";

/** Stack picker, search and saved items, each in a clean browser profile. */
export async function library(browser, origin) {
  const context = await browser.newContext({
    viewport: { width: 1440, height: 940 },
    permissions: ["clipboard-read", "clipboard-write"],
    acceptDownloads: true,
  });
  const page = await context.newPage();
  page.setDefaultTimeout(6000);
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(origin);
  const clipboard = async (button) => {
    await button.click();
    await page.waitForTimeout(80);
    return page.evaluate(() => navigator.clipboard.readText());
  };
  const nav = (name) =>
    page.locator("nav a").filter({ hasText: name }).first().click();
  const modal = page.locator("dialog");
  const answer = (text) => page.once("dialog", (d) => d.accept(text));

  // Every stack writes its own complete, valid timing for every easing.
  const bad = await page.evaluate(async () => {
    const { items } = await import("/src/catalog.ts");
    const { promptFor } = await import("/src/prompts.ts");
    const { stacks } = await import("/src/stacks.ts");
    const { initial, easings } = await import("/src/settings.ts");
    const { cssTiming } = await import("/src/easing.ts");
    const failures = [];
    for (const item of items)
      for (const easing of easings) {
        const prompts = stacks.map((stack) =>
          promptFor(item, { ...initial(item), easing }, stack),
        );
        if (
          new Set(prompts).size !== stacks.length ||
          prompts.some((text) => /undefined|NaN|\[object/.test(text))
        )
          failures.push(item.id + " " + easing);
        const [, css] = cssTiming({ ...initial(item), easing }).match(
          /^\d+ms (.+)$/,
        );
        if (!CSS.supports("transition-timing-function", css))
          failures.push(item.id + " " + easing + " " + css);
        if (!prompts[1].includes(css)) failures.push(item.id + " omits " + css);
      }
    return failures;
  });
  assert.deepEqual(bad, []);
  const picker = page.getByLabel("Stack for AI prompts").first();
  assert.match(await clipboard(page.locator(".quick").first()), /React compon/);
  await picker.selectOption("GSAP");
  assert.match(await clipboard(page.locator(".quick").first()), /GSAP 3\.13/);
  await page.reload();
  assert.equal(await picker.inputValue(), "GSAP");
  await page.locator(".title").first().click();
  await modal.getByLabel("Stack for AI prompts").selectOption("Vue");
  assert.match(
    await clipboard(modal.getByRole("button", { name: "Copy AI prompt" })),
    /motion-v/,
  );

  // A tag runs a search.
  await modal.getByRole("button", { name: "Search button" }).click();
  await modal.waitFor({ state: "detached" });
  assert.equal(await page.getByLabel("Search motions").inputValue(), "button");
  assert.ok((await page.locator("article").count()) > 8);
  for (const [query, expected] of [
    ["popup", "Command palette"],
    ["heart", "Like burst"],
    ["faq", "Accordion expansion"],
    ["throbber", "Indeterminate spinner"],
    ["sidebar", "Navigation drawer"],
    ["odometer", "Count up"],
    ["charts", "Bar chart growth"],
  ]) {
    await page.getByLabel("Search motions").fill(query);
    const names = await page.locator(".title strong").allTextContents();
    assert.ok(names.includes(expected), `${query} should find ${expected}`);
    assert.ok(names.length < 40, `${query} matched ${names.length} effects`);
  }
  await page.getByLabel("Search motions").fill("zzqx");
  await page.getByText("No matches.").waitFor();
  await page.getByLabel("Search motions").fill("");

  // Fill a library, then rename, prune, delete, export and import it.
  await page.getByLabel("Save favorite").first().click();
  await page.locator(".title").first().click();
  answer("constructor");
  await modal.getByRole("button", { name: "Add to collection" }).click();
  await modal.getByLabel("Easing").selectOption("Spring");
  answer("Snappy");
  await modal.getByRole("button", { name: "Save preset" }).click();
  await page.keyboard.press("Escape");
  await nav("Saved items");
  answer("Launch page");
  await page.getByLabel("Rename constructor").click();
  await page.getByText("Launch page").waitFor();
  answer("Bouncy");
  await page.getByLabel("Rename Snappy for Magnetic button").click();
  await page.getByText("Bouncy").click();
  assert.equal(await modal.getByLabel("Easing").inputValue(), "Spring");
  await page.keyboard.press("Escape");
  await page.screenshot({ path: "/tmp/saved.png" });
  const [download] = await Promise.all([
    page.waitForEvent("download"),
    page.getByRole("button", { name: "Export" }).click(),
  ]);
  const file = "/tmp/motion-atlas-library.json";
  await download.saveAs(file);
  const exported = JSON.parse(readFileSync(file, "utf8"));
  assert.deepEqual(exported.favorites, ["magnet"]);
  assert.deepEqual(exported.collections, { "Launch page": ["magnet"] });
  assert.equal(exported.presets.magnet.Bouncy.easing, "Spring");
  await page.getByLabel("Remove Magnetic button from Launch page").click();
  await page.getByText("0 effects").waitFor();
  answer();
  await page.getByLabel("Delete Launch page").click();
  await page.getByLabel("Delete Launch page").waitFor({ state: "detached" });
  answer();
  await page.getByLabel("Delete Bouncy for Magnetic button").click();
  await page.getByText("Bouncy").waitFor({ state: "detached" });
  answer();
  await page.getByRole("button", { name: "Clear 1 favorite" }).click();
  // The history asks first too. Playwright answers no by itself.
  const history = page.getByRole("button", { name: /recently viewed$/ }).last();
  const viewed = await history.textContent();
  assert.match(viewed, /^Clear [1-9]/);
  await history.click();
  assert.equal(await history.textContent(), viewed);
  answer();
  await history.click();
  assert.equal(await history.textContent(), "Clear 0 recently viewed");

  const upload = async (content) => {
    writeFileSync(
      file,
      typeof content === "string" ? content : JSON.stringify(content),
    );
    await page.getByLabel("Import file").setInputFiles(file);
  };
  await upload("{");
  await page.getByText("not valid JSON").waitFor();
  await upload({ favorites: ["magnet"] });
  await page.getByText("not a Motion Atlas export").waitFor();
  await upload({
    ...exported,
    favorites: ["magnet", "nope", 4],
    presets: {
      magnet: { ...exported.presets.magnet, Broken: { duration: -1 } },
      nope: { Lost: exported.presets.magnet.Bouncy },
    },
  });
  await page.getByText("Skipped 4").waitFor();
  await page.getByText("1 effect").waitFor();
  // The same file again changes nothing. A clash keeps both presets.
  await upload(exported);
  await page.getByText(/Imported 1 favorite,/).waitFor();
  assert.equal(await page.getByLabel(/^Delete Bouncy/).count(), 1);
  exported.presets.magnet.Bouncy.duration = 900;
  await upload(exported);
  await page.getByText("Bouncy (2)").waitFor();
  await page.reload();
  await nav("Saved items");
  await page.getByText("Bouncy (2)").waitFor();
  await nav("Collections");
  assert.equal(await page.locator("article").count(), 1);

  // Presets from before exit, delay and stagger existed still open and play.
  await page.evaluate(() =>
    localStorage.setItem(
      "presets-stagger",
      JSON.stringify({
        Older: {
          duration: 910,
          easing: "Spring",
          intensity: 80,
          curve: [0.2, 0.8, 0.4, 1],
          stiffness: 210,
          damping: 18,
          mass: 1,
        },
      }),
    ),
  );
  await page.goto(origin + "/saved");
  await page.getByText("Older", { exact: true }).click();
  await modal.waitFor();
  const older =
    "/effects/staggered-animation?easing=spring&duration=910&intensity=80&stiffness=210&damping=18";
  await page.waitForURL(origin + older);
  assert.match(
    await clipboard(modal.getByRole("button", { name: "Copy AI prompt" })),
    /Use 910ms .*stiffness 210, damping 18, mass 1/,
  );
  assert.equal(await modal.locator("output").first().textContent(), "910ms");
  await modal.locator(".pattern").first().click();
  await page.reload();
  await modal.waitFor();
  assert.equal(await modal.locator("output").first().textContent(), "910ms");
  await page.keyboard.press("Escape");
  await page.evaluate(() => localStorage.removeItem("presets-stagger"));

  for (const width of [768, 390]) {
    await page.setViewportSize({ width, height: 844 });
    await page.waitForTimeout(350);
    await page.getByLabel("Toggle sidebar").click();
    await nav("Saved items");
    await page.waitForTimeout(350);
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    await page.screenshot({ path: `/tmp/saved-${width}.png` });
  }
  assert.deepEqual(errors, []);
  await context.close();
  console.log("Stack picker, search and saved item checks passed.");
}
