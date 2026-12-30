import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { PNG } from "pngjs";

// What must have changed halfway down the page and at its end.
const scrolled = {
  parallax: [".hill:last-child", "translate", "0px -75px", "0px -150px"],
  reveal: ["article:last-child", "opacity", "0.22", "1"],
  linked: [".tile", "rotate", "180deg", "360deg"],
  sticky: [".bar", "scale", "1 0.675", "1"],
  snap: ["section:last-of-type h2", "opacity", "0", "1"],
  horizontal: [".track", "translate"],
  sequence: ["figure", "--frame", "9", "17"],
  velocity: ["body", "--now", "0.5", "1"],
  depth: [".stage", "--z", "1.5", "3"],
  progress: [".bar", "scale", "0.5 1", "1"],
};
const read = (id) => readFileSync(`src/native/${id}.html`, "utf8");

/** Native scroll-driven CSS and View Transitions, as the copied documents. */
export async function native(browser, origin) {
  const ids = readdirSync("src/native").map((f) => f.replace(".html", ""));
  const context = await browser.newContext({
    viewport: { width: 640, height: 400 },
    permissions: ["clipboard-read", "clipboard-write"],
  });
  const page = await context.newPage();
  page.setDefaultTimeout(6000);
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(origin + "/nowhere");
  const { scrolls, pages } = await page.evaluate(async () => {
    const { items } = await import("/src/catalog.ts");
    return {
      scrolls: items.filter((i) => i.trigger === "Scroll").map((i) => i.id),
      pages: items
        .filter((i) => i.category === "Page transitions")
        .map((i) => i.id),
    };
  });
  const transitions = [...pages, "view", "shared"];
  assert.deepEqual(ids.toSorted(), [...scrolls, ...transitions].toSorted());
  for (const id of ids)
    assert.doesNotMatch(read(id), /https?:|<canvas|<img|@import/, id);

  const value = (selector, name) =>
    page.evaluate(
      ([selector, name]) =>
        getComputedStyle(document.querySelector(selector))
          .getPropertyValue(name)
          .trim(),
      [selector, name],
    );
  const scroll = (part) =>
    page.evaluate(async (part) => {
      const el = document.documentElement;
      el.style.scrollSnapType = "none";
      scrollTo(0, (el.scrollHeight - innerHeight) * part);
      const frame = () => new Promise((r) => requestAnimationFrame(r));
      await frame();
      await frame();
    }, part);
  for (const [id, [selector, name, half, end]] of Object.entries(scrolled)) {
    await page.setContent(read(id));
    await scroll(0);
    const start = await value(selector, name);
    await scroll(0.5);
    const middle = await value(selector, name);
    await scroll(1);
    const last = await value(selector, name);
    const near = (a, b) =>
      b.split(" ").every((n, i) => {
        return Math.abs(parseFloat(a.split(" ")[i]) - parseFloat(n)) < 0.02;
      });
    if (half)
      assert.ok(
        near(middle, half) && near(last, end),
        `${id}: ${middle}, ${last}`,
      );
    assert.ok(start !== last, id + " never moves");
    await scroll(0);
    assert.equal(await value(selector, name), start, id + " goes back");
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      id + " overflows sideways",
    );
  }
  // The row ends exactly at the right edge.
  await page.setContent(read("horizontal"));
  await scroll(1);
  assert.equal(
    await page.evaluate(() =>
      Math.round(
        document.querySelector(".track").getBoundingClientRect().right,
      ),
    ),
    640,
  );
  // Text leans only while the page moves.
  await page.setContent(read("velocity"));
  const lean = () =>
    page.evaluate(
      () =>
        new DOMMatrix(getComputedStyle(document.querySelector("li")).transform)
          .c,
    );
  assert.ok(Math.abs(await lean()) < 0.001);
  await scroll(0.4);
  assert.ok(Math.abs(await lean()) > 0.1);
  await page.waitForTimeout(300);
  assert.ok(Math.abs(await lean()) < 0.001);
  // The heading holds its place while blocks pass, then leaves.
  await page.setContent(read("pin"));
  const top = () =>
    page.evaluate(
      () => document.querySelector("h2").getBoundingClientRect().top,
    );
  await page.evaluate(() => scrollTo(0, 260));
  const held = await top();
  await page.evaluate(() => scrollTo(0, 460));
  assert.equal(await top(), held);
  assert.ok(Math.abs(held - 168) < 1);

  // Reduced motion keeps the position bar and nothing else.
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const [id, [selector, name]] of Object.entries(scrolled)) {
    await page.setContent(read(id));
    await scroll(0);
    const start = await value(selector, name);
    await scroll(1);
    assert.equal((await value(selector, name)) !== start, id === "progress");
  }
  // Without the feature every element is still visible.
  await page.emulateMedia({ reducedMotion: "no-preference" });
  for (const id of ["reveal", "snap", "horizontal"]) {
    await page.setContent(
      read(id).replace("animation-timeline: scroll()", "missing: scroll()"),
    );
    await scroll(0);
    const opacity = await value(scrolled[id][0], "opacity");
    assert.equal(opacity, "1", id + " fallback");
  }

  // Page transitions run halfway, end on the other page and come back.
  const shoot = async () => PNG.sync.read(await page.screenshot()).data;
  const visible = () =>
    page.evaluate(() =>
      [...document.querySelectorAll(".page")].findIndex((p) => !p.hidden),
    );
  const midway = () =>
    page.evaluate(async () => {
      await new Promise((r) => setTimeout(r, 60));
      const list = document
        .getAnimations()
        .filter((a) => a.effect.pseudoElement?.startsWith("::view-transition"));
      for (const a of list) {
        a.pause();
        a.currentTime = 240;
      }
      return list.length;
    });
  const finish = () =>
    page.evaluate(() => document.getAnimations().forEach((a) => a.finish()));
  for (const id of transitions) {
    await page.goto("about:blank");
    await page.setContent(read(id));
    const first = await shoot();
    let previous = first;
    for (const target of [1, 0]) {
      await page.locator(".page:not([hidden]) button").click({
        position: { x: 12, y: 8 },
      });
      assert.ok((await midway()) > 0, id + " has no transition");
      const between = await shoot();
      await finish();
      await page.waitForTimeout(80);
      assert.equal(await visible(), target, id);
      const after = await shoot();
      if (id !== "through")
        assert.ok(!between.equals(previous) && !between.equals(after), id);
      assert.ok(!after.equals(previous), id);
      previous = after;
    }
    // Pressing again before it ends still leads to the right page.
    for (let i = 0; i < 3; i++) {
      await page.evaluate(() =>
        document.querySelector(".page:not([hidden]) button").click(),
      );
      await page.waitForTimeout(70);
    }
    await page.waitForTimeout(700);
    assert.equal(await visible(), 1, id);
    assert.equal(
      await page.evaluate(() => document.activeElement.textContent),
      await page.locator(".page:not([hidden]) button").innerText(),
    );
    // Reduced motion and older browsers change the page at once.
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.locator(".page:not([hidden]) button").click();
    assert.equal(await midway(), 0, id + " ignores reduced motion");
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.evaluate(() => {
      document.startViewTransition = undefined;
      document.querySelector(".page:not([hidden]) button").click();
    });
    assert.equal(await visible(), 1, id);
  }

  // The dialog runs the same document it copies, with the current timing.
  const app = await context.newPage();
  app.setDefaultTimeout(6000);
  app.on("pageerror", (e) => errors.push(e.message));
  await app.setViewportSize({ width: 1440, height: 940 });
  const requests = [];
  app.on("request", (r) => requests.push(r.url()));
  await app.goto(origin + "/effects/page-push-and-pop?duration=900");
  const panel = app.locator(".native");
  await panel.waitFor();
  assert.ok(!requests.some((url) => url.includes("push.html")));
  await panel.locator("summary").click();
  await panel.getByRole("button", { name: "Copy HTML" }).click();
  await app.waitForTimeout(80);
  const copied = await app.evaluate(() => navigator.clipboard.readText());
  assert.match(copied, /--time: 900ms;\n\s*--ease: cubic-bezier\(0\.32, 0\.72/);
  assert.equal(await panel.locator("iframe").getAttribute("srcdoc"), copied);
  const inner = panel.frameLocator("iframe");
  await inner.getByRole("button", { name: "Open Coast" }).click();
  await inner.getByRole("button", { name: "Back" }).waitFor();
  await app.getByRole("combobox", { name: "Easing" }).selectOption("Snappy");
  await app.waitForFunction(() =>
    /--ease: linear\(/.test(document.querySelector(".native iframe").srcdoc),
  );
  await app.goto(origin + "/effects/scroll-linked-animation");
  await panel.locator("summary").click();
  await inner.locator(".tile").hover();
  await app.mouse.wheel(0, 500);
  await app.waitForTimeout(300);
  assert.notEqual(
    await inner.locator(".tile").evaluate((el) => getComputedStyle(el).rotate),
    "0deg",
  );
  await app.goto(origin + "/effects/toggle-animation");
  await app.locator(".prompt-actions").waitFor();
  assert.equal(await panel.count(), 0);
  for (const width of [768, 390, 320]) {
    await app.setViewportSize({ width, height: 844 });
    await app.goto(origin + "/effects/circular-reveal");
    await panel.locator("summary").click();
    await panel.locator("iframe").waitFor();
    await panel.scrollIntoViewIfNeeded();
    assert.ok(
      await app.evaluate(
        () =>
          document.documentElement.scrollWidth <= innerWidth &&
          document.querySelector("dialog").scrollWidth <=
            document.querySelector("dialog").clientWidth,
      ),
    );
    await app.screenshot({ path: `/tmp/native-${width}.png` });
  }
  assert.deepEqual(errors, []);
  await context.close();
  console.log("Native scroll and View Transition checks passed.");
}
