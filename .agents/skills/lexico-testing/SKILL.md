---
name: lexico-testing
description: Run, diagnose or extend Lexico's Node and Playwright Core browser scenarios, route inventory and mobile viewport checks.
---

# Lexico browser testing

Use the repository root with Node 20+ and installed Google Chrome. Run `npm ci` when dependencies are missing or the lockfile changed. On Windows use `npm.cmd` if script execution is restricted.

- `npm test` runs `tests/prototype.cjs` with isolated mobile contexts. It starts a temporary loopback preview and closes it afterward. Leave `LEXICO_URL` unset for this path. To test an existing local preview, set it to the root URL including the trailing slash.
- For a focused run use `node --test --test-reporter=spec --test-name-pattern=flashcards tests/prototype.cjs`. Substitute an existing scenario name. Run the full suite for shared helpers, global styles or navigation.
- `inventory` checks the registered routes, controls, image loads, five navigation destinations and overflow at 360, 390 and 393px. The legacy Learning Hub redirect sits outside the 50 registered pages. Reconcile any intentional route count change against `shared/routes.js` and the README.
- Extend the existing `scenario` harness. Use `nav` for setup, `btn` for data-ui selectors and `click` or `wait` for route plus body readiness. Assert visible outcomes and use `state()` for persisted effects. Wait for a specific DOM, media or state condition instead of adding fixed sleeps.
- Diagnose the first failing assertion with its route and viewport. Check missing resources, console errors and exceptions. Keep checks intact when the task is setup or review. Report what failed and what was actually exercised, especially for microphone input and real devices.
