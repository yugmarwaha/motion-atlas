import { mkdirSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { build } from "vite";
import { PNG } from "pngjs";
import assert from "node:assert/strict";

export async function verify(page, browser) {
  const root = ".qa";
  mkdirSync(root, { recursive: true });
  const records = await page.evaluate(async () => {
    const { items } = await import("/src/catalog.ts");
    const { isolatedEffect } = await import("/tests/isolated-effect.ts");
    const { initial } = await import("/src/shared.tsx");
    const { promptFor } = await import("/src/prompts.ts");
    return items.map((i, j) => {
      const settings = {
        ...initial(i),
        duration: 870,
        intensity: 93,
        stagger: 140,
        easing: ["Linear", "Ease out", "Ease in-out", "Custom", "Spring"][
          j % 5
        ],
      };
      return {
        ...i,
        settings,
        code: isolatedEffect(i, settings),
        prompt: promptFor(i, settings),
      };
    });
  });
  assert.equal(records.length, 166);
  let imports = "";
  for (const [index, r] of records.entries()) {
    assert.doesNotMatch(r.code, /canvas|getContext|\.\.\/|\.\//i);
    assert.ok(
      r.prompt.includes(r.name) &&
        r.prompt.includes(r.settings.easing) &&
        r.prompt.includes(r.info),
    );
    assert.match(r.prompt, /870ms/);
    assert.match(r.prompt, /93%/);
    assert.doesNotMatch(r.prompt, /undefined|NaN/);
    const specifics = r.prompt
      .slice(r.prompt.indexOf(r.info) + r.info.length + 1)
      .split(" Trigger on ")[0]
      .trim();
    assert.ok(specifics.length > 50, r.id + " needs a specific prompt");
    if (r.settings.easing === "Spring")
      assert.match(r.prompt, /settles exactly on its target, about 1239ms/);
    writeFileSync(root + "/" + r.id + ".tsx", r.code);
    imports += "import Demo" + index + ' from "./' + r.id + '"\n';
  }
  writeFileSync(
    root + "/tsconfig.json",
    JSON.stringify({
      extends: "../tsconfig.json",
      compilerOptions: {
        types: [],
        noUnusedLocals: true,
        noUnusedParameters: true,
      },
      include: ["*.tsx"],
    }),
  );
  writeFileSync(
    root + "/index.html",
    '<!doctype html><body style="margin:0;background:#111"><div id="root"></div><script type="module" src="./fixture.jsx"></script></body>',
  );
  const metadata = JSON.stringify(
    records.map(({ id, settings, trigger }) => ({ id, settings, trigger })),
  );
  const fixture = `
 import React from "react"
 import {createRoot} from "react-dom/client"
 const items=${metadata}
 const root=createRoot(document.getElementById('root'))
 window.show=(start,progress,live=false)=>{
 root.render(<div style={{display:'grid',gridTemplateColumns:'repeat(5,320px)'}}>{items.slice(start,start+20).map(({id,settings},j)=>{
 const Effect=components[start+j]
 return <div key={id} id={id} style={{position:'relative',width:320,height:190,overflow:'hidden'}}>{paint(Effect,id,settings,progress,live)}</div>})}</div>)
 }
 window.show(0,0)
 `;
  const exportApp =
    imports +
    "const components=[" +
    records.map((_, i) => "Demo" + i).join(",") +
    "]\n" +
    "const paint=(Demo,id,settings,progress,live)=><Demo progress={live?undefined:progress} timing={live?{duration:320,delay:0}:undefined}/>\n" +
    fixture;
  writeFileSync(root + "/fixture.jsx", exportApp);
  try {
    execFileSync("node_modules/.bin/tsc", ["-p", root], { encoding: "utf8" });
  } catch (err) {
    console.log(
      [
        ...new Set(
          err.stdout.split("\n").map((s) => s.slice(s.indexOf("error TS"))),
        ),
      ].slice(0, 25),
    );
    throw Error("Export type checking failed");
  }
  console.log("166 standalone TSX files type-checked");
  await build({
    configFile: false,
    root,
    logLevel: "error",
    esbuild: { jsx: "automatic" },
    build: { outDir: "exports" },
  });
  writeFileSync(
    root + "/fixture.jsx",
    `import {Preview} from "../src/shared"
 import {byId} from "../src/shared"
 import "../src/style.css"
 const components=[]
 const paint=(_,id,settings,progress)=><Preview item={byId(id)} time={progress} options={settings}/>` +
      fixture,
  );
  await build({
    configFile: false,
    root,
    logLevel: "error",
    esbuild: { jsx: "automatic" },
    build: { outDir: "previews" },
  });
  const faults = [];
  async function load(dir) {
    const p = await browser.newPage({ viewport: { width: 1600, height: 760 } });
    p.on("pageerror", (e) => faults.push(e.message));
    await p.route("http://test.local/**", (route) => {
      const name = new URL(route.request().url()).pathname;
      return name === "/" || /^\/assets\/[a-z0-9_.-]+$/i.test(name)
        ? route.fulfill({
            path: root + "/" + dir + (name === "/" ? "/index.html" : name),
          })
        : route.abort();
    });
    await p.goto("http://test.local");
    await p
      .locator("#books button")
      .waitFor({ timeout: 5000 })
      .catch((e) => {
        console.log(faults);
        throw e;
      });
    return p;
  }
  const pages = await Promise.all(["previews", "exports"].map(load));
  const diffs = [],
    staticEffects = [],
    inactive = [];
  const sheet = new PNG({
    width: 1600,
    height: 190 * Math.ceil(records.length / 5),
  });
  for (let start = 0; start < records.length; start += 20) {
    const group = records.slice(start, start + 20);
    const previous = [],
      animated = new Set();
    for (const time of [0, 0.25, 0.5, 0.75, 1]) {
      const [preview, output] = await Promise.all(
        pages.map(async (p) => {
          await p.evaluate(
            async ([start, time]) => {
              window.show(start, time);
              await new Promise((r) =>
                requestAnimationFrame(() =>
                  requestAnimationFrame(() => requestAnimationFrame(r)),
                ),
              );
            },
            [start, time],
          );
          return PNG.sync.read(await p.screenshot());
        }),
      );
      for (const [j, r] of group.entries()) {
        let mismatches = 0;
        const left = (j % 5) * 320,
          top = Math.floor(j / 5) * 190;
        if (time === 0.5)
          PNG.bitblt(
            preview,
            sheet,
            left,
            top,
            320,
            190,
            left,
            top + (start / 5) * 190,
          );
        const pixel = Buffer.alloc(320 * 190 * 4);
        for (let y = 0; y < 190; y++) {
          const n = ((top + y) * 1600 + left) * 4;
          const row = preview.data.subarray(n, n + 1280);
          row.copy(pixel, y * 1280);
          if (!row.equals(output.data.subarray(n, n + 1280)))
            for (let x = 0; x < 1280; x += 4) {
              if (
                [0, 1, 2].some(
                  (k) => Math.abs(row[x + k] - output.data[n + x + k]) > 3,
                )
              )
                mismatches++;
            }
        }
        if (mismatches > 32) diffs.push([r.id, time, mismatches]);
        if (time === 0) previous[j] = pixel;
        else if (!pixel.equals(previous[j])) animated.add(j);
      }
      if (time === 0.5 && start === 0)
        writeFileSync("/tmp/exports.png", PNG.sync.write(output));
    }
    staticEffects.push(
      ...group.filter((_, j) => !animated.has(j)).map((r) => r.id),
    );
    const live = pages[1];
    await live.evaluate((start) => window.show(start, 0, true), start);
    await live.waitForTimeout(85);
    const missing = await live.evaluate(
      async (group) => {
        const checks = [];
        for (const { id, trigger } of group) {
          const el = document.querySelector("#" + id + " button"),
            rect = el.getBoundingClientRect();
          const before = el.innerHTML;
          const point = {
            clientX: rect.x + 220,
            clientY: rect.y + 112,
            bubbles: true,
          };
          if (trigger === "Click") el.click();
          if (trigger === "Hover")
            el.dispatchEvent(new PointerEvent("pointerover", point));
          if (trigger === "Scroll")
            el.dispatchEvent(
              new WheelEvent("wheel", {
                deltaY: 400,
                bubbles: true,
                cancelable: true,
              }),
            );
          if (trigger === "Drag") {
            el.setPointerCapture = () => {};
            el.hasPointerCapture = () => true;
            el.dispatchEvent(new PointerEvent("pointerdown", point));
            el.dispatchEvent(
              new PointerEvent("pointermove", {
                ...point,
                clientX: point.clientX + (id === "swipe" ? -130 : 130),
                clientY: point.clientY + (id === "sheet" ? -126 : 126),
              }),
            );
          }
          checks.push({ el, before, id });
        }
        for (let i = 0; i < 5; i++) {
          await new Promise((r) => setTimeout(r, 90));
          for (const c of checks)
            if (c.before !== c.el.innerHTML) c.changed = true;
        }
        return checks.filter((c) => !c.changed).map((c) => c.id);
      },
      group.map(({ id, trigger }) => ({ id, trigger })),
    );
    inactive.push(...missing);
  }
  writeFileSync("/tmp/effects.png", PNG.sync.write(sheet));
  console.log(
    "Screenshot mismatches",
    diffs.length,
    diffs.slice(0, 35),
    "static",
    staticEffects,
    "unresponsive",
    inactive,
    "browser errors",
    faults.slice(0, 3),
  );
  await Promise.all(pages.map((p) => p.close()));
  assert.equal(
    faults.length + diffs.length + staticEffects.length + inactive.length,
    0,
  );
}
