import assert from "node:assert/strict";
import { existsSync, readFileSync, statSync } from "node:fs";

/** The file Vercel would serve: a real file, a folder index, then the app. */
export function hosted(path) {
  const name = decodeURIComponent(path).replace(/\/$/, "");
  if (name.includes(".")) return "dist" + name;
  const own = `dist${name}/index.html`;
  return existsSync(own) ? own : "dist/index.html";
}

/** Addresses, history, share cards and embeds. */
export async function urls(browser, origin) {
  const context = await browser.newContext({
    viewport: { width: 1440, height: 940 },
    permissions: ["clipboard-read", "clipboard-write"],
  });
  const page = await context.newPage();
  page.setDefaultTimeout(6000);
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const modal = page.locator("dialog");
  const address = () => page.url().slice(origin.length);
  const at = (path) =>
    page
      .waitForFunction(
        (path) => location.pathname + location.search === path,
        path,
      )
      .catch(() => assert.equal(address(), path));
  const copied = async (name) => {
    await page.getByRole("button", { name, exact: true }).first().click();
    await page.waitForTimeout(80);
    return page.evaluate(() => navigator.clipboard.readText());
  };
  await page.goto(origin);

  // Every effect and category has a unique address that reads back.
  const { effects, categories, wrong } = await page.evaluate(async () => {
    const { items, categories } = await import("/src/catalog.ts");
    const routes = await import("/src/routes.ts");
    const { initial, easings } = await import("/src/settings.ts");
    const read = (path) => routes.readRoute(new URL(path, location.origin));
    const wrong = [];
    for (const item of items)
      for (const easing of easings) {
        const o = {
          ...initial(item),
          duration: 1230,
          easing,
          intensity: 55,
          exit: 450,
          delay: 80,
          stagger: 0,
          ...(easing === "Custom" && { curve: [0.1, -0.2, 0.3, 1.25] }),
          ...(easing === "Spring" && { stiffness: 80, damping: 9, mass: 0.4 }),
        };
        const { detail } = read(routes.effectPath(item, o));
        if (
          detail?.id !== item.id ||
          JSON.stringify(detail.o) !== JSON.stringify(o)
        )
          wrong.push(item.id + " " + easing);
      }
    for (const cat of categories)
      if (read(routes.pagePath({ ...routes.home, cat })).cat !== cat)
        wrong.push(cat);
    return {
      effects: items.map((i) => ({
        name: i.name,
        info: i.info,
        path: routes.effectPath(i),
      })),
      categories: categories.map((cat) =>
        routes.pagePath({ ...routes.home, cat }),
      ),
      wrong,
    };
  });
  assert.deepEqual(wrong, []);
  const paths = [...effects.map((e) => e.path), ...categories];
  assert.equal(new Set(paths).size, paths.length);

  // Opening, tuning, hopping and closing all leave usable history.
  await page.locator(".title").first().click();
  await at("/effects/magnetic-button");
  await modal
    .getByRole("slider", { name: "Duration", exact: true })
    .press("ArrowRight");
  await modal.getByLabel("Easing").selectOption("Ease out");
  await at("/effects/magnetic-button?easing=ease-out&duration=370");
  assert.match(await page.title(), /^Magnetic button/);
  await page.reload();
  assert.equal(await modal.locator("output").first().textContent(), "370ms");
  await modal.getByRole("button", { name: "3D tilt" }).click();
  await at("/effects/3d-tilt");
  await page.goBack();
  await modal.getByRole("heading", { name: "Magnetic button" }).waitFor();
  assert.equal(await modal.getByLabel("Easing").inputValue(), "Ease out");
  await page.goBack();
  await modal.waitFor({ state: "detached" });
  assert.equal(address(), "/");
  await page.goForward();
  await modal.waitFor();
  await page.keyboard.press("Escape");
  await at("/");

  // Pages, categories, filters and searches.
  await page.locator("nav a").filter({ hasText: "Scroll" }).click();
  await at("/categories/scroll");
  await page.locator(".title").first().click();
  await modal.waitFor();
  await page.keyboard.press("Escape");
  await at("/categories/scroll");
  await page.getByLabel("Search motions").fill("frosted glass");
  await at("/categories/scroll?q=frosted+glass");
  await page.goto(origin + "/search?q=frosted+glass&trigger=auto");
  assert.equal(
    await page.locator(".title strong").first().textContent(),
    "Glassmorphism",
  );
  assert.equal(
    await page
      .getByRole("button", { name: "Auto", exact: true })
      .ariaSnapshot(),
    '- button "Auto" [pressed]',
  );
  await page.locator("nav a").filter({ hasText: "Quiz" }).click();
  await at("/quiz");
  await page.goBack();
  assert.equal(
    await page.getByLabel("Search motions").inputValue(),
    "frosted glass",
  );
  await page.goto(origin + "/effects/no-such-effect");
  await page.getByText("Nothing lives at this address").waitFor();
  await page.getByRole("button", { name: "Browse gallery" }).click();
  await at("/");

  // Names that every object inherits are not collections.
  await page.evaluate(() =>
    localStorage.setItem("collections", '{"Mine":["magnet"]}'),
  );
  for (const name of ["constructor", "toString", "__proto__", "Mine"]) {
    await page.goto(`${origin}/collections?name=${name}`);
    await page.locator("article").first().waitFor();
    assert.equal(await page.locator("article").count(), 1, name);
  }
  await page.evaluate(() => localStorage.removeItem("collections"));
  await page.goto(origin + "/");

  // Links are real, so they open in a new tab.
  const [tab] = await Promise.all([
    context.waitForEvent("page"),
    page
      .locator(".title")
      .nth(1)
      .click({ modifiers: ["ControlOrMeta"] }),
  ]);
  await tab.locator("dialog").waitFor();
  assert.match(tab.url(), /\/effects\/sibling-displacement$/);
  await tab.close();

  // Old hash links and damaged settings still open something sensible.
  const old = {
    id: "toggle",
    o: { duration: 300, easing: "Spring", intensity: 80, curve: [0, 0, 1, 1] },
  };
  Object.assign(old.o, { stiffness: 50, damping: 12, mass: 1 });
  await page.goto("about:blank");
  await page.goto(`${origin}/#${encodeURIComponent(JSON.stringify(old))}`);
  await at(
    "/effects/toggle-animation?easing=spring&duration=300&intensity=80&stiffness=50",
  );
  await page.goto(
    `${origin}/effects/toggle-animation?duration=-4&easing=nope&curve=1&mass=x&intensity=70`,
  );
  await modal.waitFor();
  assert.deepEqual(await modal.locator("output").allTextContents(), [
    "700ms",
    "700ms",
    "0ms",
    "70%",
  ]);

  // CSS rejects a curve that leaves 0 to 1 in time, so a link cannot set one.
  for (const [curve, expected] of [
    ["5,0,-3,1", ""],
    ["0.2,0,1.01,1", ""],
    ["0,-0.5,1,1.5", "0,-0.5,1,1.5"],
  ]) {
    await page.goto(
      `${origin}/effects/toggle-animation?easing=custom&curve=${curve}`,
    );
    await at(
      "/effects/toggle-animation?easing=custom&curve=" +
        (expected || "0.2,0.8,0.4,1"),
    );
    const prompt = await copied("Copy AI prompt");
    const [bezier] = prompt.match(/cubic-bezier\([^)]+\)/);
    assert.ok(
      await page.evaluate(
        (text) => CSS.supports("transition-timing-function", text),
        bezier,
      ),
      bezier,
    );
  }

  // Compare keeps its tracks in the address. The Laboratory shares a copy.
  await page.goto(origin + "/compare");
  await page.getByLabel("Effect").first().selectOption("dock");
  await page.waitForTimeout(350);
  const compared = await copied("Share link");
  assert.equal(compared, page.url());
  await page.reload();
  assert.equal(await page.getByLabel("Effect").first().inputValue(), "dock");
  assert.deepEqual(
    await page
      .getByLabel("Easing")
      .evaluateAll((els) => els.map((e) => e.value)),
    ["Linear", "Ease in-out", "Spring"],
  );
  await page.goto(origin + "/laboratory");
  await page.getByLabel("Object", { exact: true }).selectOption("Card");
  const setup = await copied("Share link");
  await page.getByLabel("Object", { exact: true }).selectOption("Button");
  await page.goto(setup);
  await page.getByText("This is a shared setup").waitFor();
  assert.equal(
    await page.getByLabel("Object", { exact: true }).inputValue(),
    "Card",
  );
  await page.getByLabel("Trigger", { exact: true }).selectOption("Click");
  await page.goto(origin + "/laboratory?setup=%7B%7D");
  assert.equal(await page.getByText("This is a shared setup").count(), 0);
  assert.equal(
    await page.getByLabel("Object", { exact: true }).inputValue(),
    "Button",
  );
  assert.equal(
    await page.getByLabel("Trigger", { exact: true }).inputValue(),
    "Hover",
  );

  // The copied embed runs inside another site.
  await page.goto(origin + "/effects/toggle-animation?duration=300");
  await modal.waitFor();
  const code = await copied("Copy embed");
  assert.match(code, /\/embed\/toggle-animation\?duration=300"/);
  const host = await context.newPage();
  // Chrome blocks a public page from framing localhost, so frame the build.
  await context.route("https://motion.local/**", (route) =>
    route.fulfill({ path: hosted(new URL(route.request().url()).pathname) }),
  );
  host.on("pageerror", (e) => errors.push("embed: " + e.message));
  await host.route("https://blog.example/", (route) =>
    route.fulfill({
      contentType: "text/html",
      body: code.replace(origin, "https://motion.local"),
    }),
  );
  await host.goto("https://blog.example/");
  const effect = host.frameLocator("iframe").locator(".pattern");
  await effect.waitFor();
  await host.waitForTimeout(300);
  const resting = await effect.innerHTML();
  await effect.click();
  await host.waitForTimeout(500);
  assert.notEqual(resting, await effect.innerHTML());
  assert.equal(
    await host
      .frameLocator("iframe")
      .locator(".embed > a")
      .getAttribute("href"),
    "/effects/toggle-animation?duration=300",
  );
  await host.screenshot({ path: "/tmp/embed.png" });
  await host.goto(origin + "/embed/no-such-effect");
  await host.getByText("This effect does not exist").waitFor();
  await host.close();

  // Link previews: readable without JavaScript, each with its own image.
  for (const { name, info, path } of effects) {
    const html = readFileSync(hosted(path), "utf8");
    const file = path.split("/").at(-1);
    const encoded = info.replaceAll("&", "&amp;").replaceAll('"', "&quot;");
    assert.ok(html.includes(`<title>${name} · Motion Atlas</title>`), path);
    assert.ok(html.includes(`content="${encoded}. `), path);
    assert.ok(html.includes(`/cards/${file}.jpg"`), path);
    assert.ok(statSync(`dist/cards/${file}.jpg`).size > 8000, path);
  }
  for (const path of categories)
    assert.ok(existsSync(`dist${path}/index.html`));
  assert.equal(
    readFileSync("dist/sitemap.xml", "utf8").match(/<loc>/g).length,
    paths.length + 6,
  );
  const site = await context.newPage();
  site.on("pageerror", (e) => errors.push("hosted: " + e.message));

  for (const [path, text] of [
    ["/effects/magnetic-button?duration=500", "Copy embed"],
    ["/categories/physics", "Pendulum"],
    ["/easings", "Material standard"],
    ["/search?q=toast", "Toast notification"],
    ["/embed/like-burst", "Like burst · Motion Atlas"],
    ["/nowhere/else", "Nothing lives at this address"],
  ]) {
    await site.goto("https://motion.local" + path);
    await site.getByText(text).first().waitFor();
  }
  assert.deepEqual(errors, []);
  await context.close();
  console.log("Address, history, embed and share card checks passed.");
}
