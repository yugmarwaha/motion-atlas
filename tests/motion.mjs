import assert from "node:assert/strict";

/** Easing library, timing controls, reduced motion and performance hints. */
export async function motion(browser, origin) {
  const context = await browser.newContext({
    viewport: { width: 1440, height: 940 },
    permissions: ["clipboard-read", "clipboard-write"],
  });
  const page = await context.newPage();
  page.setDefaultTimeout(6000);
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const modal = page.locator("dialog");
  const copied = async (button) => {
    await button.click();
    await page.waitForTimeout(80);
    return page.evaluate(() => navigator.clipboard.readText());
  };
  await page.goto(origin + "/nowhere");

  // The performance hints match what the running effects really change.
  const costs = await page.evaluate(async () => {
    const { measure } = await import("/tests/measure.tsx");
    const { costOf, costBrief } = await import("/src/cost.ts");
    const { items } = await import("/src/catalog.ts");
    const measured = measure();
    return items
      .filter(
        (i) =>
          costOf(i).properties.toSorted().join() !== measured[i.id].join() ||
          /undefined/.test(costBrief(i)) ||
          (costOf(i).level !== "Compositor" && !costOf(i).tip),
      )
      .map((i) => `${i.id}: ${measured[i.id]}`);
  });
  assert.deepEqual(costs, []);

  // Reduced versions jump, dissolve or hold. None of them ever tweens.
  const { calm, wrong } = await page.evaluate(async () => {
    const { rehearse } = await import("/tests/measure.tsx");
    const { reduced } = await import("/src/effects/reduced.ts");
    const { items } = await import("/src/catalog.ts");
    const { promptFor } = await import("/src/prompts.ts");
    const { initial } = await import("/src/settings.ts");
    const seen = await rehearse(),
      wrong = [];
    for (const item of items) {
      const { alternative, text } = reduced[item.id],
        { drawings, responds } = seen[item.id];
      const most = { still: 2, highlight: 1 }[alternative.mode] ?? 2;
      if (drawings > most + (item.trigger === "Drag" || item.id === "snap"))
        wrong.push(`${item.id} drew ${drawings} different frames`);
      if (!responds && alternative.mode !== "still")
        wrong.push(`${item.id} never responds`);
      if (!promptFor(item, initial(item)).includes(text.slice(1)))
        wrong.push(`${item.id} prompt has no alternative`);
    }
    return { calm: Object.keys(reduced).length, wrong };
  });
  assert.deepEqual(wrong, []);
  assert.equal(calm, 152);

  // Stagger moves the starts, never the end, and only where it is offered.
  const spread = await page.evaluate(async () => {
    const { cascade } = await import("/src/effects/timing.ts");
    const { timingControls } = await import("/src/effects/spec.ts");
    const { items } = await import("/src/catalog.ts");
    const { initial, readSettings } = await import("/src/settings.ts");
    const { frames } = await import("/tests/measure.tsx");
    const wrong = [];
    const end = (1 + 0.16 * 6) / 2;
    for (const stagger of [0, 0.5, 1, 3])
      if (Math.abs(cascade(end, 6, 6, 2, 0.16, stagger) - 1) > 1e-9)
        wrong.push("cascade ends early or late at " + stagger);
    for (const item of items) {
      const o = initial(item);
      const [a, b] = [100, 260].map((stagger) =>
        frames(item, { ...o, stagger }).join(),
      );
      if ((a !== b) !== timingControls(item).stagger) wrong.push(item.id);
    }
    const { exit, delay, stagger, ...old } = initial(items[0]);
    if (JSON.stringify(readSettings(old)) !== JSON.stringify(initial(items[0])))
      wrong.push("settings saved before exit, delay and stagger");
    if (readSettings({ ...old, delay: -5 })) wrong.push("negative delay");
    return wrong;
  });
  assert.deepEqual(spread, []);

  // Enter waits for the delay. Leaving takes its own time and never waits.
  await page.goto(
    origin + "/effects/toggle-animation?duration=300&exit=900&delay=500",
  );
  await modal.waitFor();
  const button = modal.locator(".pattern");
  const thumb = () =>
    button
      .locator("span")
      .last()
      .evaluate((el) => +el.style.transform.match(/-?[\d.]+/)[0]);
  await button.click();
  await page.waitForTimeout(250);
  assert.equal(await thumb(), -21.5);
  await page.waitForTimeout(900);
  assert.equal(await thumb(), 21.5);
  await button.click();
  await page.waitForTimeout(450);
  const midway = await thumb();
  assert.ok(midway > -21 && midway < 21, "still leaving, at " + midway);
  await page.waitForTimeout(800);
  assert.equal(await thumb(), -21.5);
  // Changing your mind during the delay cancels it.
  await button.click();
  await page.waitForTimeout(150);
  await button.click();
  await page.waitForTimeout(700);
  assert.equal(await thumb(), -21.5);
  // The timeline includes the delay.
  await modal.getByLabel("Frame").fill("0.5");
  assert.equal(await thumb(), -21.5);
  await modal.getByLabel("Frame").fill("1");
  assert.equal(await thumb(), 21.5);
  await modal.getByLabel("Live interaction").click();
  const prompt = await copied(
    modal.getByRole("button", { name: "Copy AI prompt" }),
  );
  assert.match(prompt, /Wait 500ms before entering\. .* in 900ms\./);
  assert.match(prompt, /When prefers-reduced-motion is set, move the thumb/);
  await modal.getByLabel("Exit duration").press("End");
  await page.waitForFunction(() => location.search.includes("exit=4000"));
  await modal.getByRole("button", { name: "Reset", exact: true }).click();
  assert.equal(await modal.getByLabel("Stagger").count(), 0);

  // The reduced preview works without changing any system setting.
  const toggle = modal.getByLabel("Preview reduced motion");
  await toggle.check();
  await modal.getByText("Reduced motion: Move the thumb").waitFor();
  assert.equal(await modal.getByLabel("Frame").count(), 0);
  await button.click();
  await page.waitForTimeout(40);
  assert.equal(await thumb(), 21.5);
  await toggle.uncheck();
  await modal.getByLabel("Frame").waitFor();
  await page.goto(origin + "/effects/expanding-cards");
  await toggle.check();
  await button.click();
  await page.waitForFunction(
    () =>
      document.querySelectorAll("dialog [data-motion-art] > span").length > 1,
  );
  await page.waitForTimeout(400);
  assert.equal(await modal.locator("[data-motion-art] > span").count(), 1);
  await page.keyboard.press("Escape");

  // Every curve in every syntax describes the same movement.
  const bad = await page.evaluate(async () => {
    const { curves, formats, valueOf, nameOf, timingOf } =
      await import("/src/curves.ts");
    const { easeOf } = await import("/tests/measure.tsx");
    const wrong = [];
    for (const c of curves)
      for (const duration of [200, 900]) {
        const all = formats(c, duration),
          f = valueOf(c, duration);
        for (const [name, text] of Object.entries(all)) {
          if (/undefined|NaN/.test(text)) wrong.push(`${c.name} ${name}`);
          if (
            !["Motion", "GSAP"].includes(name) &&
            !CSS.supports("transition-timing-function", text)
          )
            wrong.push(`${c.name} ${text}`);
          const g = await easeOf(name, text);
          // GSAP names its own curves, which only resemble the Béziers.
          const room = name === "GSAP" && c.gsap ? 0.13 : 0.02;
          for (let i = 0; g && i <= 50; i++)
            if (Math.abs(g(i / 50) - f(i / 50)) > room) {
              wrong.push(
                `${c.name} as ${name} is off by ${(g(i / 50) - f(i / 50)).toFixed(3)} at ${i / 50}`,
              );
              break;
            }
        }
        if (
          c.settings &&
          c.name !== "Linear" &&
          nameOf(timingOf(c, 1)) !== c.name
        )
          wrong.push(c.name + " has a twin");
      }
    return wrong;
  });
  assert.deepEqual(bad, []);

  await page.locator("nav a").filter({ hasText: "Easings" }).click();
  await page.waitForURL("**/easings");
  const card = page.locator(".curve-card").filter({ hasText: "Quart out" });
  assert.equal(
    await copied(card.getByLabel("Copy cubic-bezier")),
    "cubic-bezier(0.25, 1, 0.5, 1)",
  );
  assert.match(await copied(card.getByLabel("Copy linear()")), /^linear\(0, /);
  assert.match(await copied(card.getByLabel("Copy Motion")), /duration: 0\.9/);
  assert.match(await copied(card.getByLabel("Copy GSAP")), /"power3\.out"/);
  const bouncy = page.locator(".curve-card").filter({ hasText: "Bouncy" });
  assert.equal(await bouncy.getByLabel("Copy cubic-bezier").count(), 0);
  const runner = card.locator(".runner"),
    place = () =>
      runner.evaluate((el) => new DOMMatrix(getComputedStyle(el).transform).e);
  await card.getByLabel("Play Quart out").click();
  await page.waitForTimeout(300);
  const partway = await place();
  await page.waitForTimeout(800);
  assert.ok(partway > 20 && partway < (await place()) - 0.5);
  await card.getByLabel("Try Quart out on an effect").click();
  await modal.waitFor();
  assert.match(
    page.url(),
    /toggle-animation\?easing=custom&curve=0\.25,1,0\.5,1/,
  );
  const easing = modal.getByLabel("Easing");
  assert.equal(await easing.inputValue(), "Quart out");
  await easing.selectOption("Snappy");
  assert.equal(await modal.getByLabel("stiffness").inputValue(), "400");
  await modal.getByLabel("stiffness").press("ArrowRight");
  assert.equal(await easing.inputValue(), "Spring");
  await page.keyboard.press("Escape");
  await page.waitForURL("**/easings");
  for (const width of [768, 390, 320]) {
    await page.setViewportSize({ width, height: 844 });
    await page.waitForTimeout(350);
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    await page.screenshot({ path: `/tmp/easings-${width}.png` });
  }
  assert.deepEqual(errors, []);
  await context.close();
  console.log(
    "Easing library, timing, reduced motion and performance checks passed.",
  );
}
