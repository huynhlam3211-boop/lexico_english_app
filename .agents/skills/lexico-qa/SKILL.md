---
name: lexico-qa
description: Plan, run and report Lexico QA across functional regressions, mobile usability, accessibility checks and manual learner walkthroughs. Use to verify a change, diagnose a reproducible failure or assess release readiness.
---

# Lexico QA

Trace the real entry and exit through `README.md`, `shared/routes.js` and `body[data-page]`. Set up an isolated Chrome context with fixtures that represent the goal. Include an existing saved record when the change touches persistence or personalization. Assert a learner-visible result and the stored effect when an action updates progress.

## Verify against the existing suite

- Use Node 20+ and Google Chrome. Run `npm ci` for a clean install and `npm test` for `tests/journey.cjs`, `tests/discovery.cjs` and `tests/prototype.cjs`. Use `npm.cmd` in PowerShell if needed. With `LEXICO_URL` unset, the suite starts its own loopback server from `tests/static.cjs`. For an existing preview, use the root URL with a trailing slash. `npm run dev` provides a manual preview at `http://127.0.0.1:8765/`.
- Run `npm run test:a11y` after changes to the learning journey. Inspect the screenshots and the unresolved `review` targets in `test-results/journey/audit.json`. Use `docs/TEST_RESULTS.md` to distinguish browser simulations from hardware checks.
- Focus with `node --test --test-reporter=spec --test-name-pattern=flashcards tests/prototype.cjs`, substituting an existing scenario name. Run the full suite for shared styles, navigation or core changes. `inventory` covers registered pages, live controls, linked destinations, image loads and horizontal overflow at 360, 390 and 393px. It excludes the retired Learning Hub redirect.
- Extend the `scenario` harness when coverage is requested or a specific regression needs it. Use `nav` for setup, `wait` or `click` for the URL and `data-page`, and `state()` for `lexico.prototype.v1`. Inspect `lexico_learn_present_simple_v1` separately when relevant. Wait for a DOM, media or state condition. Trace the first failing route, response, console error or state transition before retrying.

## Choose manual and functional checks

Exercise first run and resume, one failure or cancellation and a successful finish. For a persisted action, use Back, reload and repeat to check that progress, XP and claims are applied once for the same completion. Check affected screens at 360, 390 and 393px for overlap with fixed controls and for reachable final actions. Test keyboard focus and announcements where appropriate, and verify the typed or suggested speaking path and reduced-motion feedback. Use a goal-based walkthrough for usability and record recovery and comprehension as well as completion.

| Feature | Regression checks |
| --- | --- |
| World to Words | Save a word and find it in the chosen collection and review path. Try an unknown term, repeated save and cancelled entry. |
| Personal Knowledge Map | Seed an older record and check that unknown, saved and practiced examples show evidence-appropriate states. Compare the map and list after practice and reload. |
| Life Simulation | Follow two scripted branches, including a typed path with microphone unavailable. Verify the agreed behavior for interruption and repeat completion. |
| Mistake DNA | Use fixtures with no attempts, one miss and repeated comparable mistakes. Check the selected practice target, how corrected attempts update the result and whether revisiting feedback re-records the mistake. |

Report the scenario, browser and viewport, expected and observed behavior, reproduction, impact and untested conditions. Distinguish automated checks, simulated walkthroughs and participant sessions. A headless fallback check does not establish real microphone behavior.
