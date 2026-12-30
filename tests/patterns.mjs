import assert from "node:assert/strict";

/** Overlays, forms, page transitions and lists, each through its own trigger. */
export async function patterns(browser, origin) {
  const context = await browser.newContext({
    viewport: { width: 1440, height: 940 },
    hasTouch: true,
  });
  const page = await context.newPage();
  page.setDefaultTimeout(6000);
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const surface = page.locator("dialog .pattern"),
    art = surface.locator("[data-motion-art] > span").last();
  const open = async (path) => {
    await page.mouse.move(2, 2);
    await page.goto(origin + "/effects/" + path);
    await surface.waitFor();
    await page.waitForTimeout(120);
    const box = await surface.boundingBox(),
      scale = Math.min(box.width / 320, box.height / 190);
    // Positions in the 320x190 design space, measured from the center.
    return (x, y) => [
      box.x + box.width / 2 + x * scale,
      box.y + box.height / 2 + y * scale,
    ];
  };
  const until = (check, arg) => page.waitForFunction(check, arg);
  const style = (locator, name) =>
    locator.evaluate((el, name) => el.style[name], name);

  // The first tooltip waits. The next ones follow the pointer at once.
  let at = await open("tooltip");
  const tip = art.locator(":scope > span").nth(4);
  await page.mouse.move(...at(-72, 26));
  await page.waitForTimeout(200);
  assert.equal(await style(tip, "opacity"), "0");
  await page.waitForTimeout(550);
  assert.equal(await style(tip, "opacity"), "1");
  assert.equal(await tip.innerText(), "Bold");
  await page.mouse.move(...at(72, 26));
  await page.waitForTimeout(40);
  assert.equal(await tip.innerText(), "Comment");
  assert.equal(await style(tip, "opacity"), "1");
  await page.mouse.move(2, 2);
  await page.waitForTimeout(250);
  assert.equal(await style(tip, "opacity"), "0");
  // Passing over the row never opens one.
  await page.mouse.move(...at(-72, 26));
  await page.waitForTimeout(150);
  await page.mouse.move(2, 2);
  await page.waitForTimeout(500);
  assert.equal(await style(tip, "opacity"), "0");
  await page.keyboard.press("Tab");
  for (let i = 0; i < 20; i++) {
    if (await surface.evaluate((el) => el === document.activeElement)) break;
    await page.keyboard.press("Tab");
  }
  await page.waitForTimeout(700);
  assert.equal(await style(tip, "opacity"), "1");

  // A menu keeps one corner on the point and always opens inward.
  at = await open("context-menu");
  const menu = art.locator(":scope > span").nth(1);
  for (const [x, y] of [
    [-90, -50],
    [90, -40],
    [-80, 60],
    [100, 60],
  ]) {
    await page.mouse.click(...at(x, y));
    await until((el) => el.style.opacity === "1", await menu.elementHandle());
    const box = await menu.evaluate((el) => ({
      left: el.offsetLeft - 160,
      top: el.offsetTop - 95,
      right: el.offsetLeft + el.offsetWidth - 160,
      bottom: el.offsetTop + el.offsetHeight - 95,
      origin: el.style.transformOrigin,
    }));
    const [side, edge] = box.origin.split(" ");
    assert.ok(Math.abs(box[side] - x) < 1.5 && Math.abs(box[edge] - y) < 1.5);
    assert.ok(box.left > -160 && box.right < 160);
    assert.ok(box.top > -95 && box.bottom < 95);
    await page.mouse.click(...at(0, 0));
    await until((el) => el.style.opacity === "0", await menu.elementHandle());
  }

  // The circle grows out of the click and shrinks back into the same point.
  at = await open("circular-reveal");
  const night = art.locator("span[style*='circle']");
  await page.mouse.click(...at(-70, 30));
  await page.waitForTimeout(250);
  const circle = () =>
    night.evaluate((el) => el.style.clipPath.match(/[\d.]+/g).map(Number));
  const [partial, cx, cy] = await circle();
  assert.ok(partial > 0 && partial < 200);
  assert.ok(Math.abs(cx - 50) < 1.5 && Math.abs(cy - 102) < 1.5);
  await page.waitForTimeout(600);
  const [full] = await circle();
  assert.ok(Math.abs(full - Math.hypot(240 - cx, cy)) < 0.1);
  await page.mouse.click(...at(80, -40));
  await page.waitForTimeout(200);
  assert.deepEqual((await circle()).slice(1), [cx, cy]);

  // The way back also ends with transitionend, so that alone cannot confirm.
  const holds = await page.evaluate(async () => {
    const { items } = await import("/src/catalog.ts");
    const { promptFor } = await import("/src/prompts.ts");
    const { initial } = await import("/src/settings.ts");
    const item = items.find((i) => i.id === "hold");
    return ["CSS", "Tailwind"].map((s) => promptFor(item, initial(item), s));
  });
  for (const prompt of holds)
    assert.match(prompt, /confirm only if data-holding is still set/);

  // Letting go early takes it back. Only a full hold completes.
  at = await open("hold-to-confirm");
  const done = () => art.getByText("Deleted").count();
  await page.mouse.move(...at(0, 0));
  await page.mouse.down();
  await page.waitForTimeout(600);
  await page.mouse.up();
  await page.waitForTimeout(1100);
  assert.equal(await done(), 0);
  const cover = art.locator("span[style*='inset']").last();
  assert.match(await style(cover, "clipPath"), /100%/);
  await page.mouse.down();
  await page.waitForTimeout(1600);
  assert.equal(await done(), 1);
  await page.mouse.up();
  await page.waitForTimeout(400);
  assert.equal(await done(), 1);
  // The next press starts over.
  await page.mouse.click(...at(0, 0));
  await page.waitForTimeout(400);
  assert.equal(await done(), 0);
  for (const key of [" ", "Enter"]) {
    await surface.focus();
    await page.keyboard.down(key);
    await page.waitForTimeout(400);
    await page.keyboard.up(key);
    await page.waitForTimeout(500);
    assert.equal(await done(), 0);
    await page.keyboard.down(key);
    await page.waitForTimeout(1600);
    await page.keyboard.up(key);
    await page.waitForTimeout(100);
    assert.equal(await done(), 1, "held " + JSON.stringify(key));
    await page.keyboard.press(key);
    await page.waitForTimeout(400);
    assert.equal(await done(), 0);
  }
  // Assistive technology sends a click without any press.
  await surface.evaluate((el) => el.click());
  await page.waitForTimeout(1600);
  assert.equal(await done(), 1);

  // A finger works like the mouse.
  const session = await context.newCDPSession(page);
  const touch = (type, x, y) =>
    session.send("Input.dispatchTouchEvent", {
      type,
      touchPoints: type === "touchEnd" ? [] : [{ x, y }],
    });
  at = await open("hold-to-confirm");
  await touch("touchStart", ...at(0, 0));
  await page.waitForTimeout(1650);
  assert.equal(await done(), 1);
  await touch("touchEnd");

  // Rows make room while dragging, and the dropped row takes the nearest slot.
  at = await open("drag-to-reorder");
  const order = () =>
    art.locator(":scope > span").evaluateAll((rows) =>
      rows
        .map((el) => [
          +el.style.transform.match(/-?[\d.]+(?=px\))/)[0],
          el.innerText.replace(/\W/g, ""),
        ])
        .sort((a, b) => a[0] - b[0])
        .map((row) => row[1])
        .join(" "),
    );
  assert.equal(await order(), "Strategy Research Design Launch");
  await page.mouse.move(...at(0, -60));
  await page.mouse.down();
  await page.mouse.move(...at(0, 0), { steps: 6 });
  await page.mouse.move(...at(0, 14), { steps: 4 });
  assert.equal(await order(), "Research Design Strategy Launch");
  await page.mouse.up();
  await page.waitForTimeout(500);
  assert.equal(await surface.getAttribute("aria-valuenow"), "67");
  await surface.focus();
  await page.keyboard.press("ArrowUp");
  await page.keyboard.press("ArrowUp");
  await page.waitForTimeout(800);
  assert.equal(await order(), "Strategy Research Design Launch");
  await page.keyboard.press("ArrowDown");
  await page.waitForTimeout(500);
  assert.equal(await order(), "Research Strategy Design Launch");
  await page.keyboard.press("End");
  assert.equal(await order(), "Research Design Launch Strategy");
  await touch("touchStart", ...at(0, 60));
  for (const y of [40, 20, 0, -30, -58]) await touch("touchMove", ...at(0, y));
  await touch("touchEnd");
  await page.waitForTimeout(500);
  assert.equal(await order(), "Strategy Research Design Launch");

  // Two quick clicks end where they started.
  for (const path of [
    "modal-dialog",
    "floating-label",
    "page-push-and-pop",
    "fade-through",
    "list-item-add-and-remove",
    "svg-path-morph",
    "code-input",
  ]) {
    at = await open(path);
    const before = await art.innerHTML();
    await surface.click();
    // The first frame can be late on a busy computer.
    for (let i = 0; i < 20 && (await art.innerHTML()) === before; i++)
      await page.waitForTimeout(50);
    assert.notEqual(await art.innerHTML(), before, path);
    await surface.click();
    await page.waitForTimeout(700);
    assert.equal(await art.innerHTML(), before, path);
  }
  assert.deepEqual(errors, []);
  await context.close();
  console.log("Overlay, form, page and list checks passed.");
}
