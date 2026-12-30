import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, readdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";

const read = (path) => readFileSync("dist/" + path, "utf8");

const snippet = (id) => readFileSync(`src/snippets/${id}.tsx`, "utf8");

/** The text files in the build and the MCP server, as an agent uses them. */
export async function agents(browser, origin) {
  const page = await browser.newPage();
  await page.goto(origin + "/nowhere");
  // What the app itself copies, to compare everything else with.
  const app = await page.evaluate(async () => {
    const { items } = await import("/src/catalog.ts");
    const { promptFor } = await import("/src/prompts.ts");
    const { initial } = await import("/src/settings.ts");
    const { stacks } = await import("/src/stacks.ts");
    const { slug } = await import("/src/routes.ts");
    return items.map((i) => ({
      id: i.id,
      slug: slug(i.name),
      name: i.name,
      prompts: Object.fromEntries(
        stacks.map((s) => [s, promptFor(i, initial(i), s)]),
      ),
    }));
  });
  await page.close();

  const index = read("llms.txt");
  assert.match(index, /^# Motion Atlas\n\n> 166 /);
  const links = [...index.matchAll(/\]\(https:\/\/[^/]+\/([^)]+)\)/g)];
  assert.equal(links.length, app.length + 2);
  for (const [, path] of links) assert.ok(read(path).length > 200, path);
  const full = read("llms-full.txt");
  for (const { id, slug, name, prompts } of app) {
    const text = read(`effects/${slug}.md`);
    assert.ok(text.startsWith(`# ${name}\n`), name);
    assert.ok(text.includes(prompts["React + Motion"]), name);
    assert.ok(full.includes(text.trim()), name);
    const code = readdirSync("src/snippets").includes(id + ".tsx");
    assert.equal(text.includes("```tsx"), code, name);
    if (code)
      assert.ok(
        text.includes(snippet(id).trim()),
        name + " has its own timing",
      );
  }
  const skill = read("skills/motion-atlas/SKILL.md");
  assert.match(
    skill,
    /^---\nname: motion-atlas\ndescription: .{50,1024}\n---\n/,
  );

  // The package as npm would install it, away from this repository.
  const folder = mkdtempSync(join(tmpdir(), "motion-atlas-mcp-"));
  execFileSync("npm", ["run", "build:mcp"], { stdio: "pipe" });
  execFileSync(
    "npm",
    ["pack", "--ignore-scripts", "--pack-destination", folder],
    { cwd: "mcp", stdio: "pipe" },
  );
  const [archive] = readdirSync(folder);
  execFileSync("tar", ["-xzf", archive], { cwd: folder });
  const client = new Client({ name: "test", version: "1.0.0" });
  const transport = new StdioClientTransport({
    command: process.execPath,
    args: [join(folder, "package/dist/server.js")],
    cwd: folder,
    stderr: "pipe",
  });
  let complaints = "";
  transport.stderr.on("data", (data) => (complaints += data));
  await client.connect(transport);
  const call = async (name, args) => {
    const { content, isError } = await client.callTool({
      name,
      arguments: args,
    });
    return { text: content[0].text, failed: !!isError };
  };
  const good = async (name, args) => {
    const { text, failed } = await call(name, args);
    assert.ok(!failed, text);
    return text;
  };
  try {
    const { tools } = await client.listTools();
    assert.deepEqual(tools.map((t) => t.name).toSorted(), [
      "get_prompt",
      "get_snippet",
      "search_effects",
    ]);
    assert.ok(tools.every((t) => t.annotations.readOnlyHint));

    const find = async (args) => JSON.parse(await good("search_effects", args));
    const cards = await find({
      query: "Other cards should move away when I hover over one",
    });
    assert.equal(cards.effects[0].effect, "sibling-displacement");
    assert.ok(cards.effects.length <= 8);
    const modals = await find({ query: "modal", limit: 3, snippetOnly: true });
    assert.equal(modals.effects.length, 3);
    assert.ok(modals.effects.every((e) => e.hasSnippet));
    const all = await find({ query: "", limit: 50 });
    assert.deepEqual([all.total, all.effects.length], [166, 50]);
    const forms = await find({ query: "", category: "Forms", limit: 50 });
    assert.ok(forms.effects.every((e) => e.category === "Forms"));
    assert.equal((await find({ query: "zzzzqqq" })).total, 0);

    // Every prompt in every stack is the text the app copies.
    for (const { slug, prompts } of app)
      for (const [stack, prompt] of Object.entries(prompts))
        assert.equal(await good("get_prompt", { effect: slug, stack }), prompt);
    for (const effect of [
      "Magnetic button",
      "magnet",
      "https://motion-atlas-rust.vercel.app/effects/magnetic-button?duration=500",
    ])
      assert.match(await good("get_prompt", { effect }), /Magnetic button/);
    const tuned = await good("get_prompt", {
      effect: "stagger",
      curve: [0.2, 0, 0, 1],
      duration: 450,
      delay: 120,
      stagger: 50,
    });
    assert.match(tuned, /Use 450ms .* Custom cubic-bezier\(0\.2, 0, 0, 1\)/);
    assert.match(tuned, /Wait 120ms .* 50% of the gap/);
    assert.match(
      await good("get_prompt", { effect: "magnet", text: "Buy" }),
      /Use the text "Buy"/,
    );

    for (const { id, slug } of app) {
      const { text, failed } = await call("get_snippet", { effect: slug });
      const written = readdirSync("src/snippets").includes(id + ".tsx");
      assert.equal(failed, !written, slug);
      // Scroll effects start with a comment about their timing.
      if (written) assert.ok(text.endsWith(snippet(id)), slug);
      else assert.match(text, /has no snippet\. Use get_prompt/);
    }
    assert.match(
      await good("get_snippet", {
        effect: "accordion",
        easing: "Spring",
        stiffness: 300,
        damping: 30,
      }),
      /\{ type: "spring", stiffness: 300, damping: 30, mass: 1 \} as const;/,
    );

    // Asked for on purpose, even a value the app starts with applies.
    for (const [effect, duration, expected] of [
      ["toggle", 700, "0.7"],
      ["toast", 2200, "0.36"],
      ["toast", 4000, "0.655"],
    ])
      assert.ok(
        (await good("get_snippet", { effect, duration })).includes(
          `{ duration: ${expected}, ease: [0.22, 1, 0.36, 1] }`,
        ),
        `${effect} ${duration}`,
      );

    // Mistakes get an answer the agent can act on, and the server stays up.
    const missing = await call("get_prompt", { effect: "magnetic buton" });
    assert.ok(missing.failed);
    assert.match(missing.text, /Closest: Magnetic button/);
    for (const args of [
      { effect: "magnet", duration: 99999 },
      { effect: "magnet", stack: "jQuery" },
      { effect: "magnet", curve: [2, 0, 0, 1] },
      {},
    ])
      assert.ok((await call("get_prompt", args)).failed, JSON.stringify(args));
    await good("get_prompt", { effect: "magnet" });
    assert.equal(complaints, "");
  } finally {
    await client.close();
  }
  console.log("Agent files and the MCP server match the app.");
}
