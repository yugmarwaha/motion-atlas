import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const ids = readdirSync("src/snippets").map((f) => f.replace(".tsx", ""));
const name = (text, role = "button") => [role, { name: text }];

/** What a person would do with each snippet, and what has to happen. */
const checks = {
  async magnet({ page, by, root, rest }) {
    const button = by(...name("Hover me")),
      before = await button.boundingBox();
    await page.mouse.move(before.x + before.width, before.y + before.height);
    await rest();
    const after = await button.boundingBox();
    assert.ok(after.x > before.x + 10 && after.y > before.y + 3);
    await page.mouse.move(2, 500);
    await rest();
    const back = await button.boundingBox();
    assert.ok(Math.abs(back.x - before.x) < 1);
    assert.ok(root);
  },
  async tilt({ page, root, rest }) {
    const card = root.locator("article"),
      box = await card.boundingBox();
    await page.mouse.move(box.x + 10, box.y + 10);
    await rest();
    // Leaning away from the pointer: left edge back, top edge back.
    assert.ok((await shift(card, "m13")) > 0.1);
    assert.ok((await shift(card, "m23")) > 0.1);
    await page.mouse.move(2, 500);
    await rest();
    assert.ok(Math.abs(await shift(card, "m13")) < 0.01);
  },
  async expand({ page, by, rest }) {
    const button = by(...name("New project")),
      small = (await button.boundingBox()).width;
    await button.hover();
    await rest();
    assert.ok((await button.boundingBox()).width > small + 60);
    await page.mouse.move(2, 500);
    await rest();
    assert.ok(Math.abs((await button.boundingBox()).width - small) < 1);
    await button.focus();
    await page.keyboard.press("Shift");
    await rest();
    assert.ok((await button.boundingBox()).width > small + 60);
  },
  async spot({ root, rest }) {
    await root.locator("article").hover({ position: { x: 40, y: 30 } });
    await rest();
    const light = root.locator("article > div");
    assert.match(
      await light.evaluate((el) => getComputedStyle(el).backgroundImage),
      /at 40px 30px/,
    );
    assert.equal(
      await light.evaluate((el) => getComputedStyle(el).opacity),
      "1",
    );
  },
  async accordion({ by, root, rest }) {
    const button = by(...name("Delivery"));
    await button.click();
    await rest();
    const panel = root.getByText("Orders leave");
    assert.ok((await panel.boundingBox()).height > 30);
    assert.equal(await button.getAttribute("aria-expanded"), "true");
    await button.click();
    await rest();
    assert.equal(await panel.count(), 0);
  },
  async tabs({ by, root, rest }) {
    await by(...name("Month")).click();
    await rest();
    const pill = root.locator("button > span:empty"),
      target = by(...name("Month"));
    const [a, b] = [await pill.boundingBox(), await target.boundingBox()];
    assert.ok(Math.abs(a.x - b.x) < 1 && Math.abs(a.width - b.width) < 1);
    assert.equal(await target.getAttribute("aria-pressed"), "true");
  },
  async stagger({ root, rest }) {
    await rest();
    for (const item of await root.locator("li").all())
      assert.equal(await opacity(item), "1");
  },
  async shared({ page, by, rest }) {
    await by(...name("Open picture")).click();
    await rest();
    const large = await by(...name("Close picture")).boundingBox();
    assert.ok(Math.abs(large.width - 320) < 1);
    await by(...name("Close picture")).click();
    await rest();
    const small = await by(...name("Open picture")).boundingBox();
    assert.ok(Math.abs(small.width - 96) < 1);
    // The button that was used is gone, so its replacement has the focus.
    for (const next of ["Close picture", "Open picture"]) {
      await page.keyboard.press("Enter");
      await rest();
      assert.equal(await focusedName(page), next);
    }
  },
  async insert({ by, root, rest }) {
    await by(...name("Add")).click();
    await rest();
    assert.deepEqual(await words(root.locator("li")), [
      "Task 3",
      "Task 2",
      "Task 1",
    ]);
    await by(...name("Remove task 2")).click();
    await rest();
    assert.deepEqual(await words(root.locator("li")), ["Task 3", "Task 1"]);
  },
  async dropdown({ page, by, rest }) {
    const button = by(...name("Options"));
    await button.click();
    await rest();
    await by(...name("Rename")).waitFor();
    await page.keyboard.press("Escape");
    await rest();
    assert.equal(await by(...name("Rename")).count(), 0);
    // Escape and choosing an item both give the focus back.
    for (const key of ["Escape", "Enter"]) {
      await button.press("Enter");
      await rest();
      await page.keyboard.press("Tab");
      assert.equal(await focused(page), "Rename");
      await page.keyboard.press(key);
      await rest();
      assert.equal(await by(...name("Rename")).count(), 0);
      assert.equal(await focused(page), "Options");
    }
    // Leaving with Tab closes it without pulling the focus back.
    await button.press("Enter");
    await rest();
    await page.keyboard.press("Shift+Tab");
    await rest();
    assert.equal(await by(...name("Rename")).count(), 0);
    assert.notEqual(await focused(page), "Options");
  },
  async toast({ by, root, rest }) {
    await by(...name("Save")).click();
    await rest();
    const toast = root.getByText("Changes saved");
    assert.equal(await opacity(toast), "1");
    await toast.waitFor({ state: "detached" });
  },
  async sheet({ page, by, rest }) {
    await by(...name("Open sheet")).click();
    await rest();
    const sheet = by(...name("Share", "dialog")),
      box = await sheet.boundingBox();
    assert.ok(Math.abs(box.y + box.height - 600) < 2);
    await page.mouse.move(box.x + 300, box.y + 120);
    await page.mouse.down();
    await page.mouse.move(box.x + 300, box.y + 290, { steps: 8 });
    await page.mouse.up();
    await rest();
    assert.equal(await sheet.count(), 0);
    await by(...name("Open sheet")).click();
    await rest();
    await page.keyboard.press("Escape");
    await rest();
    assert.equal(await sheet.count(), 0);
    assert.equal(await focused(page), "Open sheet");
  },
  async drawer({ page, by, rest }) {
    await by(...name("Menu")).click();
    await rest();
    const drawer = by(...name("Menu", "dialog"));
    assert.ok(Math.abs((await drawer.boundingBox()).x) < 1);
    await page.keyboard.press("Escape");
    await rest();
    assert.equal(await drawer.count(), 0);
    assert.equal(await focused(page), "Menu");
  },
  async progress({ page, root }) {
    const bar = root.locator("div");
    await page.evaluate(() => scrollTo(0, 700));
    await page.waitForTimeout(150);
    const width = (await bar.boundingBox()).width;
    assert.ok(width > 200 && width < 980, "progress is " + width);
  },
  async reveal({ page, root, rest }) {
    const last = root.locator("section").last();
    assert.ok((await opacity(last)) < 0.01);
    await last.scrollIntoViewIfNeeded();
    await page.mouse.wheel(0, 400);
    await rest();
    assert.equal(await opacity(last), "1");
  },
  async parallax({ page, root }) {
    const [back, title] = [root.locator("div"), root.locator("h1")];
    await page.evaluate(() => scrollTo(0, 210));
    await page.waitForTimeout(150);
    const [a, b] = await Promise.all([back, title].map((l) => shift(l)));
    assert.ok(a > 60 && b > 20 && a > b, `${a} and ${b}`);
  },
  async type({ page, root, rest }) {
    await page.waitForTimeout(100);
    const typed = root.locator("span").first(),
      part = await typed.innerText();
    assert.ok(part.length < 23);
    await rest();
    assert.equal(await typed.innerText(), "Motion explains change.");
  },
  async letters({ root, rest }) {
    await rest();
    assert.equal(await root.locator("h1").innerText(), "Stagger");
    assert.equal(await opacity(root.locator("span").last()), "1");
  },
  async words({ root, rest }) {
    await rest();
    assert.match(await root.innerText(), /^Make every change clear\.\s*$/);
    assert.equal(await opacity(root.locator("span").last()), "1");
  },
  async count({ root, rest }) {
    await rest();
    assert.equal(await root.innerText(), "12,345");
  },
  async ticker({ by, root, rest }) {
    await by(...name("Add 1,343")).click();
    await rest();
    await by(...name("3,391", "img")).waitFor();
    const tops = await root
      .locator("[role=img] > span > span")
      .evaluateAll((all) =>
        all.map((el) => Math.round(-new DOMMatrix(style(el)).f / 48)),
      );
    assert.deepEqual(tops, [3, 3, 9, 1]);
  },
  async marquee({ page, root }) {
    const row = root.locator("div > div"),
      first = await shift(row, "e");
    await page.waitForTimeout(300);
    assert.notEqual(await shift(row, "e"), first);
    const [a, b] = await root
      .locator("ul")
      .evaluateAll((all) => all.map((el) => el.offsetWidth));
    assert.equal(a, b);
  },
  async toggle({ by, rest }) {
    const button = by(...name("Notifications", "switch"));
    await button.click();
    await rest();
    assert.equal(await button.getAttribute("aria-checked"), "true");
    assert.ok(Math.abs((await shift(button.locator("span"), "e")) - 26) < 0.5);
  },
  async like({ by, root, rest }) {
    const button = by(...name("Like"));
    await button.click();
    await rest();
    assert.equal(
      await root.getByText("♥").evaluate((el) => getComputedStyle(el).color),
      "rgb(255, 78, 100)",
    );
    await button.click();
    await rest();
    assert.equal(await button.locator("span").count(), 1);
  },
  async check({ page, by, root, rest }) {
    const box = by(...name("Pack the tent", "checkbox"));
    const ring = () =>
      box.evaluate((el) => {
        const { outlineStyle, outlineWidth, opacity } = getComputedStyle(el);
        const { width } = el.getBoundingClientRect();
        return [
          outlineStyle !== "none" && parseFloat(outlineWidth) > 0,
          opacity,
          width,
        ];
      });
    assert.deepEqual(await ring(), [false, "1", 26]);
    await page.keyboard.press("Tab");
    assert.deepEqual(await ring(), [true, "1", 26]);
    await page.keyboard.press("Space");
    await rest();
    assert.equal(await opacity(root.locator("path")), "1");
  },
  async copy({ page, by, rest }) {
    await by(...name("Copy")).click();
    await rest();
    await by(...name("✓ Copied")).waitFor();
    assert.equal(
      await page.evaluate(() => navigator.clipboard.readText()),
      "npm install motion",
    );
    await by("button", { name: "Copy", exact: true }).waitFor();
  },
  async error({ page, by, root, rest }) {
    const field = by(...name("Email", "textbox"));
    await field.fill("nobody");
    await page.keyboard.press("Enter");
    await page.waitForTimeout(90);
    assert.notEqual(await shift(field, "e"), 0);
    await rest();
    assert.ok(Math.abs(await shift(field, "e")) < 0.5);
    await root.getByText("Enter an address").waitFor();
    await field.fill("a@b.c");
    await page.keyboard.press("Enter");
    assert.equal(await by("alert").innerText(), "");
  },
  async burger({ by, rest }) {
    const button = by(...name("Menu"));
    await button.click();
    await rest();
    const [top, middle] = await button.locator("span").all();
    assert.ok(Math.abs((await shift(top, "b")) - Math.SQRT1_2) < 0.01);
    assert.equal(await opacity(middle), "0");
  },
  async tooltip({ page, by, root, rest }) {
    const tip = (text) => root.locator("span", { hasText: text });
    await by(...name("Bold")).hover();
    await page.waitForTimeout(200);
    assert.equal(await tip("Bold").count(), 0);
    await page.waitForTimeout(300);
    await tip("Bold").waitFor();
    await by(...name("Link")).hover();
    await page.waitForTimeout(30);
    assert.equal(await tip("Link").count(), 1);
    await page.mouse.move(2, 500);
    await rest();
    assert.equal(await root.locator("span").count(), 0);
    await by(...name("Italic")).focus();
    await tip("Italic").waitFor();
    await page.keyboard.press("Escape");
    await rest();
    assert.equal(await root.locator("span").count(), 0);
  },
  async dialog({ page, by, rest }) {
    await by(...name("Delete…")).click();
    await rest();
    const dialog = by(...name("Delete project?", "dialog"));
    assert.equal(await opacity(dialog), "1");
    await page.keyboard.press("Escape");
    await rest();
    assert.equal(await dialog.count(), 0);
    assert.equal(await focused(page), "Delete…");
  },
  async label({ page, by, root, rest }) {
    const field = by(...name("Email", "textbox"));
    await root.locator("label").click({ force: true });
    await rest();
    assert.ok(Math.abs((await shift(root.locator("label"))) + 27) < 0.5);
    await page.keyboard.press("Tab");
    await rest();
    assert.ok(Math.abs(await shift(root.locator("label"))) < 0.5);
    await field.fill("me@home");
    await page.keyboard.press("Tab");
    await rest();
    assert.ok(Math.abs((await shift(root.locator("label"))) + 27) < 0.5);
  },
  async hold({ page, by, rest }) {
    const button = by("button");
    await button.hover();
    // Only the main button counts.
    await page.mouse.down({ button: "right" });
    await rest();
    assert.match(await button.innerText(), /Hold to delete/);
    await page.mouse.up({ button: "right" });
    await page.mouse.down();
    await page.waitForTimeout(150);
    await page.mouse.up();
    await rest();
    assert.match(await button.innerText(), /Hold to delete/);
    await button.focus();
    await page.keyboard.down("Space");
    await rest();
    await page.keyboard.up("Space");
    assert.match(await button.innerText(), /Deleted/);
  },
  async sortable({ page, root, rest }) {
    const rows = root.locator("li"),
      box = await rows.first().boundingBox();
    await page.mouse.move(box.x + 60, box.y + 20);
    await page.mouse.down();
    await page.mouse.move(box.x + 60, box.y + 90, { steps: 12 });
    await rest(200);
    await page.mouse.up();
    await rest();
    assert.equal((await words(rows))[0], "Research");
    await rows.first().focus();
    await page.keyboard.press("ArrowDown");
    await rest();
    assert.deepEqual(await words(rows), [
      "Strategy",
      "Research",
      "Design",
      "Launch",
    ]);
  },
  async cardflip({ by, rest }) {
    await by(...name("Front: What is 6 × 7?")).click();
    await rest();
    const turned = await shift(by(...name("Back: 42")), "m11");
    assert.ok(Math.abs(turned + 1) < 0.01, "turned to " + turned);
  },
};
const opacity = (l) => l.evaluate((el) => getComputedStyle(el).opacity);
const words = (l) =>
  l.evaluateAll((all) =>
    all.map((el) => el.innerText.replace(/[×\s]+$/, "").trim()),
  );
const focused = (page) =>
  page.evaluate(() => document.activeElement.textContent);
const focusedName = (page) =>
  page.evaluate(() => document.activeElement.getAttribute("aria-label"));
const shift = (l, axis = "f") =>
  l.evaluate(
    (el, axis) => new DOMMatrix(getComputedStyle(el).transform)[axis],
    axis,
  );

export async function snippets(browser, origin) {
  assert.ok(ids.length >= 25, "at least 25 snippets");
  assert.deepEqual(ids.toSorted(), Object.keys(checks).toSorted());
  const setup = await browser.newPage();
  await setup.goto(origin + "/nowhere");
  // Copies with every kind of easing have to compile, not only the originals.
  const copies = await setup.evaluate(async () => {
    const { changesFrom, isTimed, snippetFor, written } =
      await import("/src/snippets.ts");
    const { byId, initial } = await import("/src/shared.tsx");
    const result = {},
      own = {},
      wrong = [];
    for (const id of written) {
      const item = byId(id),
        base = initial(item);
      if (item.id !== id) wrong.push(id + " is not an effect");
      const copy = (change) =>
        snippetFor(id, changesFrom(item, { ...base, ...change }));
      const [plain, other, slower, eased, back] = await Promise.all([
        copy({}),
        copy({ intensity: 60, exit: 90, delay: 40, stagger: 30 }),
        copy({ duration: base.duration * 1.5 }),
        copy({ easing: "Ease out" }),
        snippetFor(id),
      ]);
      own[id] = plain;
      if (other !== plain || back !== plain) wrong.push(id + " default");
      const timing = (text) =>
        text.match(/transition = \{ duration: ([\d.]+), ease: (.+) \} as/) ??
        [];
      const [, seconds, ease] = timing(plain);
      if (isTimed(plain)) {
        // An automatic effect's duration covers several movements.
        const expected =
          item.trigger === "Auto"
            ? seconds * 1.5
            : (base.duration * 1.5) / 1000;
        if (
          Math.abs(timing(slower)[1] - expected) > 0.001 ||
          timing(slower)[2] !== ease
        )
          wrong.push(id + " duration " + timing(slower));
        if (
          timing(eased)[1] !== seconds ||
          timing(eased)[2] !== "[0.2, 0.8, 0.3, 1]"
        )
          wrong.push(id + " easing " + timing(eased));
      }
      result[id] = await Promise.all([
        copy({ easing: "Spring", stiffness: 300, damping: 30, mass: 1 }),
        copy({ easing: "Linear", duration: 300 }),
        copy({ easing: "Custom", curve: [0.2, 0, 0, 1], duration: 260 }),
      ]);
      const [spring, linear, custom] = result[id];
      if (isTimed(spring)) {
        if (
          !spring.includes(
            '{ type: "spring", stiffness: 300, damping: 30, mass: 1 }',
          )
        )
          wrong.push(id + " spring");
        if (!/\{ duration: [\d.]+, ease: "linear" \}/.test(linear))
          wrong.push(id + " linear");
        if (!/\{ duration: [\d.]+, ease: \[0\.2, 0, 0, 1\] \}/.test(custom))
          wrong.push(id + " curve");
        if (spring.match(/const transition/g).length > 1)
          wrong.push(id + " has two timing lines");
      }
      if (/from "\.|canvas|https?:/.test(spring)) wrong.push(id + " imports");
      if (
        !/reducedMotion|useReducedMotion|reduced (motion|version)/.test(spring)
      )
        if (id !== "spot") wrong.push(id + " ignores reduced motion");
    }
    return { result, own, wrong };
  });
  assert.deepEqual(copies.wrong, []);
  // Without changes, the copy is the file that the checks below use.
  for (const id of ids)
    assert.equal(
      copies.own[id],
      readFileSync(`src/snippets/${id}.tsx`, "utf8"),
      id,
    );
  await setup.close();
  // A new folder each time, because Vite reloads pages when a file it has
  // already served changes.
  const folder = ".qa/snippets-" + process.pid;
  mkdirSync(folder, { recursive: true });
  for (const [id, texts] of Object.entries(copies.result))
    texts.forEach((text, i) =>
      writeFileSync(`${folder}/${id}-${"slc"[i]}.tsx`, text),
    );
  // Outside the served folder, because Vite reloads for every new tsconfig.
  const config = join(
    mkdtempSync(join(tmpdir(), "snippets-")),
    "tsconfig.json",
  );
  writeFileSync(
    config,
    JSON.stringify({
      extends: resolve("tsconfig.json"),
      compilerOptions: {
        noUnusedLocals: true,
        noUnusedParameters: true,
        typeRoots: [resolve("node_modules/@types")],
        types: [],
      },
      include: [resolve(folder) + "/*.tsx"],
    }),
  );
  try {
    execFileSync("node_modules/.bin/tsc", ["-p", config], { encoding: "utf8" });
  } catch (err) {
    throw Error("Snippets do not compile:\n" + err.stdout);
  }

  const failures = [];
  const only = process.env.SNIPPET;
  const run = async (id, file, options = {}) => {
    // Tabs of one window slow each other down, so each check has its own.
    const context = await browser.newContext({
      viewport: { width: 1000, height: 600 },
      permissions: ["clipboard-read", "clipboard-write"],
    });
    const page = await context.newPage();
    page.setDefaultTimeout(6000);
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text());
    });
    if (options.calm) await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(origin + "/tests/blank.html");
    await page.evaluate(async (file) => {
      window.style = (el) => getComputedStyle(el).transform;
      const { mount } = await import("/tests/blank.tsx");
      await mount(file);
    }, file);
    const root = page.locator("#root");
    const tools = {
      page,
      root,
      by: (...args) => root.getByRole(...args),
      rest: (ms = options.wait ?? 1100) => page.waitForTimeout(ms),
    };
    try {
      await checks[id](tools);
      assert.deepEqual(errors, []);
    } catch (err) {
      failures.push(`${file}\n${err.message}`);
    } finally {
      await context.close();
    }
  };
  const chosen = ids.filter((id) => !only || only.split(",").includes(id));
  // A few at a time, so timers in one page do not starve another.
  const all = async (jobs) => {
    const queue = [...jobs];
    await Promise.all(
      Array.from({ length: +(process.env.JOBS ?? 4) }, async () => {
        for (let job; (job = queue.shift());) await job();
      }),
    );
  };
  await all([
    ...chosen.map(
      (id) => () =>
        run(id, `/src/snippets/${id}.tsx`, {
          wait: ["type", "count", "hold"].includes(id) ? 1900 : 1100,
        }),
    ),
    // Springs reject some keyframes, so every snippet also runs with one.
    ...chosen.map((id) => () => run(id, `/${folder}/${id}-s.tsx`)),
  ]);
  rmSync(folder, { recursive: true });
  assert.deepEqual(failures, []);
  console.log(`${chosen.length} snippets compiled and exercised.`);
}
