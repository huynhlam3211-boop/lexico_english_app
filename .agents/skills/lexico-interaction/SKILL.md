---
name: lexico-interaction
description: Wire or debug Lexico learner actions, page transitions, dialogs, saved progress, grading and session recovery in vanilla JavaScript.
---

# Lexico interaction

Trace the starting route, action, feedback, state change and return path using `README.md` and `shared/routes.js`. Verify the actual page's script order and `body[data-page]`. The listening overview is `listenIntro`, while Present Simple is `quest`.

Use the helpers exposed by `window.Lexico` in `shared/core.js`.

- Prefer native controls and stable `data-ui` hooks. `ui` selects one element, `all` selects every match, and `tap` adds keyboard handling to non-native targets. Avoid binding an existing inline action twice.
- Use `link` or `go` with route names and query arguments. Keep ordinary navigation in browser history. Follow `shared/words.js` for replacing flashcard faces via `go(name, args, true)` so Back cannot repeat grading.
- Use `sheet` for transient choices and `jump` to leave a sheet for a document. A sheet action returning false keeps it open. Existing inline dialogs have separate history handling. Check Back, Escape, cancellation, focus return and Vietnamese IME composition before accepting Enter.
- Update the relevant local state and call `save()`. Check the separate Present Simple record in `shared/learn.js` before changing progress. Use stable completion tokens with `complete` for XP. Preserve single-claim chest and promotion guards.
- Test the normal path plus an interruption, reload or repeated action. Verify both visible feedback and stored results. Keep typed replies and suggestions usable when speech recognition is unavailable.
