# Working on Lexico

Lexico is a frontend-only English learning prototype for HCI coursework. The browser runs exported HTML, CSS, local Tailwind and plain JavaScript over static HTTP without a build. Node, Playwright Core and sirv support local development and QA. Use local fixtures and browser state for demonstrations. Keep backend, database, authentication and remote AI integrations out of the prototype.

## Project map

- Read the relevant flow in `README.md` and resolve screen names in `shared/routes.js`, which registers 51 app screens and two component previews. `index.html` redirects to Home. The retired `01_learning_hub` redirects to Kingdom and stays outside the route inventory. Keep the route inventory, README and corresponding test expectations aligned when intentionally adding or changing a route.
- Each screen has its own `code.html` and may include an inline Tailwind theme, CSS or handlers. Preserve relative asset paths, `body[data-page]`, `data-ui` hooks and script loading order. Load route definitions before `shared/core.js` and load the relevant fixtures and helpers before their consumers. Limit edits to the affected markup or flow and preserve embedded images.
- `shared/core.js` supplies `window.Lexico`, route helpers, history, dialogs, playback, browser state and completion. `shared/rewards.js` and `shared/rewards.css` present already-saved awards and streaks.
- `shared/learn.js` owns Kingdom, grammar and daily lessons. `shared/words.js` and `shared/vocabulary.js` own dictionary, saved words and review. `shared/listen.js` and `shared/listening-data.js` own listening. `shared/speak.js` owns scripted conversations and `shared/write.js` owns writing and rule-based feedback. `shared/progress.js` owns Home, profile, statistics and league. `shared/audio.js` maps prompts to local clips.

## Learner state and navigation

- Preserve existing records in `lexico.prototype.v1` and `lexico_learn_present_simple_v1`. When extending state, handle absent fields and keep saved words, schedules, drafts and historical results usable. Distinguish seeded examples from learner evidence.
- Reuse `Lexico` route and sheet helpers. Keep ordinary screens in document history and preserve Back and Escape dismissal for dialogs. Follow the flashcard flow's history replacement when switching between faces.
- Use stable completion tokens with `Lexico.complete` for recorded awards and preserve the guards for chests and promotions. Back, reload and retry must leave a previously claimed award or recorded completion single-claim. Save the outcome before showing the celebration.

## Design and interaction

Follow `lexico_design_system.md` and the existing mobile screens. Preserve the light palette, local Nunito Sans and Material Symbols, Lexico bear artwork and Vietnamese interface copy with English course content. Reuse `shared/vendor/` and scope screen-specific overrides in `shared/prototype.css` by page.

Keep the main navigation in route order `home → kingdom → review → stats → league`. The center button opens review. Preserve accessible names for icons, keyboard operation, visible focus, reduced motion and a complete speaking path through typing or suggestions without microphone access. Keep relevant content visible and reachable around floating bars and fixed controls.

## Connected learning

World to Words, Personal Knowledge Map and Life Simulation share `shared/journey.js`, `shared/scenarios.js`, `shared/journey-ui.js` and `shared/journey.css`. Each loads its route-specific script last. Keep detection on-device and demo material labeled. Life Simulation shows feedback within each session. Exercise discovery, the map and role play together after shared changes. Run `npm run test:a11y` for the mobile axe checks and inspect the screenshots in `test-results/journey/` for visual issues automation misses.

## Project skills

Read the skill that matches the requested outcome. Invoke it by name or use the linked file directly if the session has yet to discover it.

- [$lexico-ui-ux](.agents/skills/lexico-ui-ux/SKILL.md) for mobile screen design, visual hierarchy and component consistency.
- [$lexico-hci](.agents/skills/lexico-hci/SKILL.md) for interaction principles, accessibility and evaluation evidence.
- [$lexico-learning-design](.agents/skills/lexico-learning-design/SKILL.md) for English practice, feedback and local personalization.
- [$lexico-qa](.agents/skills/lexico-qa/SKILL.md) for functional regressions, manual usability checks and QA reporting.

The narrower guides for [motion](.agents/skills/lexico-motion/SKILL.md) and [interaction wiring](.agents/skills/lexico-interaction/SKILL.md) remain available. The earlier [visual design](.agents/skills/lexico-ui-design/SKILL.md) and [browser testing](.agents/skills/lexico-testing/SKILL.md) names can still be invoked directly.

## Development MCP tools

- Use Playwright MCP for visual, responsive or interaction work that needs a live browser. Start `npm run dev` from the repository root if the preview is down, then open `http://127.0.0.1:8765/` in the isolated MCP browser. Inspect the affected flow at the relevant widths, use accessibility snapshots to find controls, check console or request failures and save requested evidence under `test-results/mcp/`. Use the existing Playwright Core suite for repeatable regression checks and as the fallback when MCP tools are unavailable.
- Use Context7 when a task depends on current library or framework behavior. Resolve the library, then query the relevant API with the project's version when the tool supports it. Send public library names and scoped technical questions. Keep project source, learner data and credentials out of documentation queries. Use official upstream docs if Context7 is unavailable.
- Use the local Stitch exports and `lexico_design_system.md` for design decisions. A separate Figma connection or database server is unnecessary for the current project. See [MCP setup and verification](docs/MCP_SETUP.md) for configuration and client reload steps.

## Verification

Use Node 20+ and Google Chrome. From the repository root run `npm ci` for a clean tool install, `npm run dev` for a manual preview on `127.0.0.1:8765`, or `npm test` for the self-contained browser suite. On Windows, `npm.cmd` works in PowerShell.

Use isolated browser contexts for QA. Check affected scenarios after a change and run the complete suite for shared changes. Check mobile layout at 360, 390 and 393px when relevant. Report failures and untested behavior, including microphone or physical-device checks when applicable. Keep audits, skill authoring and setup tasks free of application changes unless requested.
