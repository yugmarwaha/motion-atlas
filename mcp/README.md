# Motion Atlas MCP server

Lets a coding agent search [Motion Atlas](https://motion-atlas-rust.vercel.app/) and read its prompts and React + Motion snippets. It runs on your computer over stdio, only reads, never opens a network connection and needs no account, key or environment variable.

## Set up

The package is not on npm yet, so build it from the repository. The result is one file that needs only Node 20 or newer.

```sh
git clone https://github.com/yugmarwaha/motion-atlas
cd motion-atlas
npm ci
npm run build:mcp
```

Then add it to your agent with the full path. For Cursor, in `~/.cursor/mcp.json` or a project's `.cursor/mcp.json`:

```json
{
  "mcpServers": {
    "motion-atlas": {
      "command": "node",
      "args": ["/full/path/to/motion-atlas/mcp/dist/server.js"]
    }
  }
}
```

For Claude Code:

```sh
claude mcp add motion-atlas -- node /full/path/to/motion-atlas/mcp/dist/server.js
```

Run `npm run build:mcp` again after pulling new effects.

## Tools

| Tool             | What it returns                                                                                                                                                                 |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `search_effects` | Matching effects as JSON, best first. Takes a `query` in plain words, and optionally a `category`, `snippetOnly` and a `limit`.                                                 |
| `get_prompt`     | The instructions the app copies, for one `effect` and `stack`: React + Motion, CSS, GSAP, Tailwind or Vue. Any setting from the app can be passed as well.                      |
| `get_snippet`    | A complete React + Motion component for one `effect`, with its own timing or the duration and easing you pass. Effects without one return an error that points to `get_prompt`. |

An effect can be named by its title, its address or the last part of it: `Magnetic button`, `magnetic-button` or the whole link.

The [agent skill](../skills/motion-atlas/SKILL.md) explains when to use which tool. Copy the `motion-atlas` folder from `skills` into your agent's skills folder, such as `~/.cursor/skills` or `~/.claude/skills`.

## Development

`server.ts` imports the search, prompts and snippets of the app, so both always give the same answer. `npm test` packs the package, runs it outside the repository with a real MCP client and compares every prompt with the app.

To publish, sign in to npm and run `npm publish` in this folder. It builds first.
