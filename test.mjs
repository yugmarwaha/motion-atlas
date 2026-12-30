import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({ channel: "chrome" });
const context = await browser.newContext({
  viewport: { width: 1440, height: 940 },
  permissions: ["clipboard-read", "clipboard-write"],
});
const page = await context.newPage();
const errors = [];
page.setDefaultTimeout(6000);
page.on("pageerror", (e) => {
  errors.push(e.message);
  console.error(e.message);
});
page.on("console", (m) => {
  if (m.type() === "error") console.log(m.text());
});
await page.goto("http://127.0.0.1:5173");
await page.waitForTimeout(1300);
await page.screenshot({ path: "/tmp/gallery.png" });
console.log(await page.locator("article").count());
assert.equal(await page.locator("article").count(), 166);
import { verify } from "./verify.mjs";
await verify(page, browser);
import { library } from "./tests/library.mjs";
import { motion } from "./tests/motion.mjs";
import { patterns } from "./tests/patterns.mjs";
import { native } from "./tests/native.mjs";
import { content } from "./tests/content.mjs";
import { agents } from "./tests/agents.mjs";
import { snippets } from "./tests/snippets.mjs";
import { hosted, urls } from "./tests/urls.mjs";
await library(browser, "http://127.0.0.1:5173");
await urls(browser, "http://127.0.0.1:5173");
await motion(browser, "http://127.0.0.1:5173");
await patterns(browser, "http://127.0.0.1:5173");
await native(browser, "http://127.0.0.1:5173");
await content(browser, "http://127.0.0.1:5173");
await snippets(browser, "http://127.0.0.1:5173");
await agents(browser, "http://127.0.0.1:5173");
const spinner = page.getByLabel("Indeterminate spinner preview");
await spinner.scrollIntoViewIfNeeded();
await page.waitForTimeout(180);
const moving = await spinner.innerHTML();
await page.waitForTimeout(180);
assert.notEqual(moving, await spinner.innerHTML());
await page.evaluate(() => window.scrollTo(0, 0));
await page.waitForTimeout(180);
const stopped = await spinner.innerHTML();
await page.waitForTimeout(180);
assert.equal(stopped, await spinner.innerHTML());
await page.locator(".quick").first().click();
await page.waitForTimeout(100);
const quick = await page.evaluate(() => navigator.clipboard.readText());
assert.match(quick, /Implement Magnetic button/);
assert.match(quick, /360ms/);
for (const [q, title] of [
  [
    "Other cards should move away when I hover over one",
    "Sibling displacement",
  ],
  ["The button should feel like it attracts my mouse", "Magnetic button"],
  ["The element should bounce naturally before settling", "Spring physics"],
  ["The image should appear as if a curtain is being lifted", "Image reveal"],
  ["I want something similar to the MacBook dock", "Dock magnification"],
  ["magntic", "Magnetic button"],
]) {
  await page.locator("header input").fill(q);
  assert.equal(
    await page.locator(".title strong").first().textContent(),
    title,
  );
}
await page.locator("header input").fill("");
await page.locator(".title").first().click();
await page.waitForTimeout(280);
await page.screenshot({ path: "/tmp/detail.png" });
await page.keyboard.press("Escape");
await page.getByText("Laboratory", { exact: true }).first().click();
await page.screenshot({ path: "/tmp/lab.png" });

const button = (name) =>
  page.getByRole("button", { name, exact: true }).first();
const nav = async (name) =>
  page.locator("nav a").filter({ hasText: name }).first().click();
const frame = async (value) =>
  page.locator("[aria-label=Frame]").evaluate((el, value) => {
    Object.getOwnPropertyDescriptor(
      HTMLInputElement.prototype,
      "value",
    ).set.call(el, value);
    el.dispatchEvent(new Event("input", { bubbles: true }));
  }, value);
const snapshot = (loc) => loc.evaluate((c) => c.innerHTML);
await frame(0.5);
assert.match(
  await page.locator(".prop").nth(2).getAttribute("style"),
  /rotateY\([1-9]/,
);
await page.getByLabel("Easing").selectOption("Custom");
const handle = page.locator(".curve circle").first(),
  bounds = await handle.boundingBox();
await page.mouse.move(bounds.x + 5, bounds.y + 5);
await page.mouse.down();
await page.mouse.move(bounds.x + 32, bounds.y + 23);
await page.mouse.up();
await button("Sequence in order").click();
await button("Copy AI prompt").click();
const clipboard = () => page.evaluate(() => navigator.clipboard.readText());
await page.waitForTimeout(100);
assert.match(await clipboard(), /cubic-bezier/);
await nav("Compare");
await frame(0.5);
assert.equal(await page.locator(".track .pattern").count(), 3);
await page.waitForTimeout(250);
assert.notEqual(
  await snapshot(page.locator(".track .pattern").first()),
  await snapshot(page.locator(".track .pattern").last()),
);
await nav("Gallery");
const first = page.locator("article .pattern").first();
await page.waitForTimeout(450);
const before = await snapshot(first);
await first.hover({ position: { x: 80, y: 75 } });
await page.waitForTimeout(420);
assert.notEqual(before, await snapshot(first));
await page.mouse.move(5, 5);
await button("Save favorite").click();
await page.locator(".title").first().click();
const modal = page.locator("dialog");
await modal.locator("input[type=range]").nth(1).press("ArrowRight");
await button("Copy AI prompt").click();
await page.waitForTimeout(100);
assert.match(await clipboard(), /370ms/);
// The code stays out of the way until someone opens it.
assert.equal(await page.getByText("Copy code", { exact: true }).count(), 0);
await page.getByText("Preview AI prompt").click();
assert.equal(
  await modal.locator(".prompt-preview p").textContent(),
  await clipboard(),
);
await button("Share link").click();
await page.waitForTimeout(100);
const url = await clipboard();
await page.goto(url);
await page.reload();
await modal.waitFor();
assert.equal(await modal.locator("output").first().textContent(), "370ms");
await page.keyboard.press("Escape");
await nav("Favorites");
assert.equal(await page.locator("article").count(), 1);
await page.locator(".title").first().click();
page.once("dialog", (d) => d.accept("Reference"));
await button("Add to collection").click();
await button("Added to Reference").waitFor();
page.once("dialog", (d) => d.accept("My spring"));
await modal.getByLabel("Easing").selectOption("Spring");
await button("Save preset").click();
await button("Reset").click();
await button("My spring").click();
assert.equal(await modal.getByLabel("Easing").inputValue(), "Spring");
await button("Fullscreen").click();
await page.waitForFunction(() => document.fullscreenElement);
await button("Fullscreen").click();
await page.waitForFunction(() => !document.fullscreenElement);
await page.keyboard.press("Escape");
await nav("Collections");
await button("Reference").click();
assert.equal(await page.locator("article").count(), 1);
await nav("Recently viewed");
assert.ok((await page.locator("article").count()) > 0);
await nav("Quiz");
await page.locator(".quiz .row button").first().click();
await button("Next question").click();
assert.equal(await page.locator(".quiz .row button").count(), 4);
await nav("Glossary");
assert.equal(await page.locator(".term").count(), 166);
await button("Change theme").click();
await page.locator(".app.light").waitFor();
await button("Change theme").click();
const spring = {
  duration: 300,
  easing: "Spring",
  intensity: 100,
  curve: [0.2, 0.8, 0.4, 1],
  stiffness: 50,
  damping: 12,
  mass: 1,
};
const unsettled = await page.evaluate(async (base) => {
  const { ease, playtime } = await import("/src/effects/timing.ts");
  const failures = [];
  for (const stiffness of [10, 150, 500])
    for (const damping of [1, 12, 60])
      for (const mass of [0.1, 1, 5])
        for (const duration of [100, 700, 4000]) {
          const o = { ...base, stiffness, damping, mass, duration };
          if (
            ease(0, o) !== 0 ||
            ease(1, o) !== 1 ||
            Math.abs(ease(0.999, o) - 1) > 0.001 ||
            playtime(o) < duration
          )
            failures.push(o);
        }
  return failures;
}, spring);
assert.deepEqual(unsettled, []);
const thumb = () =>
  modal
    .locator(".pattern span")
    .last()
    .evaluate((el) => +el.style.transform.match(/-?[\d.]+/)[0]);
await page.goto(
  "http://127.0.0.1:5173/#" +
    encodeURIComponent(JSON.stringify({ id: "toggle", o: spring })),
);
await page.reload();
await modal.waitFor();
await modal.locator(".pattern").click();
await page.waitForTimeout(2200);
assert.equal(await thumb(), 21.5);
await modal.locator(".pattern").click();
await page.waitForTimeout(2200);
assert.equal(await thumb(), -21.5);
await page.keyboard.press("Escape");
await nav("Laboratory");
await button("Reset all").click();
const lift = () =>
  page
    .locator(".prop")
    .nth(2)
    .evaluate((el) => el.style.transform);
const resting = await lift();
await page.locator(".hit").hover();
await page.waitForTimeout(1700);
assert.equal(await lift(), "translateY(-35px) rotateY(68deg) scale(1)");
await page.mouse.move(5, 5);
await page.waitForTimeout(2200);
assert.equal(await lift(), resting);
await page.locator(".properties select").first().selectOption("Spring");
await page.locator(".transport button").first().click();
await page.waitForTimeout(1900);
assert.equal(await lift(), "translateY(-35px) rotateY(68deg) scale(1)");
await button("Reset all").click();
await nav("Gallery");
for (const name of ["Click", "Scroll", "Drag", "Hover", "All"])
  await button(name).click();
await page.locator("h1").click();
for (const modifier of ["Control", "Meta", "Alt", "Shift"]) {
  await page.evaluate(
    (key) =>
      document.body.dispatchEvent(
        new KeyboardEvent("keydown", { key: "r", [key]: true, bubbles: true }),
      ),
    { Control: "ctrlKey", Meta: "metaKey", Alt: "altKey", Shift: "shiftKey" }[
      modifier
    ],
  );
  await page.waitForTimeout(60);
  assert.equal(await modal.count(), 0, modifier + "+R opened an effect");
}
await page.keyboard.press("r");
await modal.waitFor();
await page.keyboard.press("Escape");
const layer = page.locator("article .pattern").nth(3);
await layer.focus();
const prior = await snapshot(layer);
await page.keyboard.press("Enter");
await page.waitForTimeout(750);
assert.notEqual(prior, await snapshot(layer));
const perf = await page.evaluate(async () => {
  let samples = [];
  for (let i = 0; i < 60; i++)
    samples.push(await new Promise(requestAnimationFrame));
  return Math.round(59000 / (samples.at(-1) - samples[0]));
});
console.log("Gallery requestAnimationFrame rate", perf);
for (const width of [1280, 1024, 768, 390, 320]) {
  await page.setViewportSize({ width, height: 844 });
  if (width === 768) await page.locator(".closed").waitFor();
  await page.waitForTimeout(380);
  assert.ok(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  );
  assert.ok(
    await page
      .locator(".filters button")
      .evaluateAll((nodes) =>
        nodes.every((el) => el.scrollWidth <= el.clientWidth + 1),
      ),
  );
  await page.screenshot({ path: "/tmp/atlas-" + width + ".png" });
}
const phone = await browser.newPage({
  isMobile: true,
  hasTouch: true,
  viewport: { width: 390, height: 844 },
  reducedMotion: "reduce",
});
phone.on("pageerror", (e) => errors.push(e.message));
await phone.goto("http://127.0.0.1:5173");
const tile = phone.locator("article .pattern").first();
await tile.waitFor();
await phone.waitForTimeout(350);
const initial = await snapshot(tile);
await tile.tap({ position: { x: 90, y: 70 } });
await phone.waitForTimeout(150);
assert.notEqual(initial, await snapshot(tile));
await phone.locator(".title").first().tap();
await phone.waitForTimeout(250);
await phone.screenshot({ path: "/tmp/mobile-detail.png" });
assert.ok(
  await phone
    .locator("dialog")
    .evaluate((el) => el.scrollWidth <= el.clientWidth),
);
assert.deepEqual(errors, []);
await phone.getByText("Preview AI prompt").tap();
assert.ok(
  await phone
    .locator("dialog")
    .evaluate((el) => el.scrollWidth <= el.clientWidth),
);
for (const [name, breakStorage] of [
  [
    "blocked",
    () =>
      Object.defineProperty(window, "localStorage", {
        get() {
          throw new DOMException("Access is denied", "SecurityError");
        },
      }),
  ],
  [
    "full",
    () => {
      Storage.prototype.setItem = () => {
        throw new DOMException("Full", "QuotaExceededError");
      };
    },
  ],
]) {
  const isolated = await browser.newContext();
  await isolated.addInitScript(breakStorage);
  const tab = await isolated.newPage();
  tab.setDefaultTimeout(6000);
  tab.on("pageerror", (e) => errors.push(name + " storage: " + e.message));
  await tab.goto("http://127.0.0.1:5173");
  await tab.locator("article").first().waitFor();
  assert.equal(await tab.locator("article").count(), 166);
  await tab.getByLabel("Save favorite").first().click();
  await tab.getByLabel("Remove favorite").first().waitFor();
  await tab.locator(".title").first().click();
  await tab.locator("dialog h2").waitFor();
  await isolated.close();
}
assert.deepEqual(errors, []);
const damaged = await browser.newContext();
const broken = await damaged.newPage();
broken.setDefaultTimeout(6000);
await broken.goto("http://127.0.0.1:5173");
await broken.evaluate(() => {
  localStorage.setItem("lab-tracks", "{}");
});
await broken.reload();
await broken.locator("nav a").filter({ hasText: "Laboratory" }).click();
await broken.getByRole("alert").waitFor();
await broken.screenshot({ path: "/tmp/page-error.png" });
await broken.getByRole("button", { name: "Back to gallery" }).click();
await broken.locator("article").first().waitFor();
await broken.evaluate(() => localStorage.setItem("favorites", "{}"));
await broken.reload();
await broken.getByRole("alert").waitFor();
await broken.screenshot({ path: "/tmp/app-error.png" });
// Clearing asks first, and a no keeps everything.
const clear = broken.getByRole("button", { name: /^Clear saved/ });
broken.once("dialog", (d) => d.dismiss());
await clear.click();
assert.equal(
  await broken.evaluate(() => localStorage.getItem("favorites")),
  "{}",
);
broken.once("dialog", (d) => d.accept());
await clear.click();
await broken.locator("article").first().waitFor();
assert.equal(await broken.locator("article").count(), 166);
await damaged.close();
const production = await context.newPage();
production.on("pageerror", (e) => errors.push(e.message));
await production.route("https://motion.local/**", async (route) => {
  await route.fulfill({
    path: hosted(new URL(route.request().url()).pathname),
  });
});
await production.goto("https://motion.local/");
await production.locator(".title").first().waitFor({ timeout: 5000 });
assert.equal(await production.locator("article").count(), 166);
await production.locator(".title").first().click();
await production.getByText("Preview AI prompt").click();
assert.equal(
  await production.locator(".prompt-preview p").textContent(),
  quick,
);
assert.equal(await production.locator(".quick").count(), 166);
assert.deepEqual(errors, []);
console.log(
  "Production bundle, clipboard, AI prompts, presets, gallery and mobile checks passed.",
);
await browser.close();
