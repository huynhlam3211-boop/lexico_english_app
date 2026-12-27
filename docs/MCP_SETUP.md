# Lexico MCP setup

Lexico is a static HTML, CSS and JavaScript prototype. Its development tools are Node, Playwright Core, Chrome and a sirv preview on loopback. Browser state and local fixtures power the learning flows. The [project Codex configuration](../.codex/config.toml) is scoped to the trusted Lexico workspace. The existing user-wide Codex configuration and its MCP entries were preserved. [Codex MCP configuration](https://developers.openai.com/codex/mcp)

## Configured tools

| Server | Setup and scope |
| --- | --- |
| Playwright | Microsoft's `@playwright/mcp@0.0.88` starts over stdio through the Windows `npx.cmd` launcher. The package is pinned and cached by npm. It uses installed Google Chrome, a sandboxed headless browser and an isolated profile. The default viewport is 390 × 844. |
| Context7 | Upstash's public MCP endpoint at `https://mcp.context7.com/mcp` uses Streamable HTTP. Codex exposes `resolve-library-id` and `query-docs`. The verified public queries required neither credentials nor a paid service. |

The repository uses Stitch HTML exports and its local design system as design references. A Figma connector was already available to the session. The app uses localStorage and has no database service. Neither integration needed a new server for this workspace.

Playwright MCP is configured for requests to `http://127.0.0.1:8765` and `http://localhost:8765`. The origin list helps prevent accidental requests and does not cover redirects. Use it with the local preview and keep Codex permissions and the Chrome sandbox active. The configuration disables page-registered WebMCP tools, browser installation and server-side code execution tools. Screenshots go under `test-results/mcp/`, which Git ignores. [Microsoft Playwright MCP options](https://github.com/microsoft/playwright-mcp#configuration)

## Load and use the tools

1. Start a new Codex conversation opened on the Lexico repository so it reads `.codex/config.toml`. In the CLI, exit the current session and launch `codex` again from the repository root, then use `/mcp`. In Codex Desktop or the IDE, open a new project conversation. If that client still shows the old tool list, quit and reopen the app or reload the IDE window, then open a new conversation on the repository. This workspace was already trusted.
2. From the repository root, `codex mcp list` should show `playwright` and `context7` as enabled. The list reports registration. Exercise a tool to verify the live connection. Context7 can show `Not logged in` while its anonymous public tools work. The public configuration needs no OAuth login or API key. [Context7 for Codex](https://github.com/upstash/context7/blob/master/docs/clients/codex.mdx)
3. If dependencies are absent on a fresh checkout, run `npm.cmd ci`. Start the preview with `npm.cmd run dev`, then direct Playwright MCP to `http://127.0.0.1:8765/`. Use snapshots to find controls, resize for mobile checks and inspect console and requests after interactions. Give screenshots an explicit workspace-relative name such as `test-results/mcp/home-390.png` when you need a predictable path. Stop a preview you started with Ctrl+C when finished.
4. Run `npm.cmd test` for repeatable regression coverage. It uses Playwright Core and its own loopback preview unless `LEXICO_URL` points to an existing preview. Use Context7 separately from the application when checking an API against current documentation.

## Verification

Checked on Windows on 2026-12-27 with Codex CLI 0.180.0, Node 24.14.0, npm 11.9.0 and Chrome 159.0.8154.113. The installed project dependencies are Playwright Core 1.66.0 and sirv 3.0.2.

- A fresh Codex app-server session loaded the project configuration. Playwright connected with 24 available tools and Context7 connected with both documentation tools. The SHA-256 of the user-wide Codex configuration matched the pre-setup value. The Lexico preview returned HTTP 404 for `.codex/config.toml`.
- Through Codex, Playwright opened the local Home page, checked horizontal overflow at 360, 390 and 393 px, captured and verified a 390 × 844 PNG at `test-results/mcp/lexico-home-390.png`, and followed the Review navigation link from the accessibility snapshot. Home and Review had zero console errors and no failed local requests in the diagnostic check. Both emitted the vendored Tailwind script's existing development-build advisory.
- Through Codex, Context7 resolved `/microsoft/playwright` and returned JavaScript documentation for configuring viewports with `browser.newContext`. The anonymous request succeeded.
- At initial setup, `npm.cmd test` passed all 13 Playwright Core scenarios, including the original 50-page inventory. See [Lexico 2.0 verification](TEST_RESULTS.md) for the expanded regression suite, mobile audit and current inventory.

## Limitations

- The Playwright launcher is written for Windows. For another OS, replace `command` with `npx` and remove the leading `/d`, `/c` and `npx.cmd` arguments. Keep the pinned package and browser flags. The first npm download needs registry access and the server needs an installed copy of Chrome.
- Context7 requires network access and anonymous requests are subject to the provider's limits. Use official library docs if public queries are unavailable. Keep credentials, source code and learner data out of documentation requests.
- Browser automation here uses headless Chrome. Physical-device behavior, visual cross-browser parity and live microphone access are outside this verification.
