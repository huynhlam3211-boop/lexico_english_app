---
name: lexico-motion
description: Implement or assess Lexico motion, including flashcard flips, Kingdom travel, chart reveals and reduced-motion alternatives.
---

# Lexico motion

Identify the trigger, resting state, interruption behavior and reduced-motion state. Inspect page-local styles alongside `shared/prototype.css` and the feature script.

- Use the motion tokens in `lexico_design_system.md` for new transitions. State changes use 120ms ease-out, entry uses 240ms cubic-bezier(0.2, 0, 0, 1), and exit uses 160ms cubic-bezier(0.3, 0, 1, 1). Existing effects such as the 200ms `.lex-flip` have their own timing.
- In `shared/words.js`, card faces are separate documents. Keep the destination readable on arrival and preserve history replacement. A transition must never determine whether a rating or reward is recorded.
- For chart and podium reveals, trace the paused CSS classes to IntersectionObserver in `shared/progress.js` or `shared/words.js`. Leave the final data visible if observers or motion are unavailable.
- For the Kingdom guide in `shared/learn.js`, check manual scroll or tap during travel, return from a lesson, and page exit. Cancel pending frames and animations when the learner takes control. Keep the selected lesson reachable between header and preview.
- Prefer opacity and transforms that preserve hit areas and existing positioning. Gate decorative CSS with `prefers-reduced-motion: no-preference`. Check the media query separately for scripted movement.

Exercise both preferences with Playwright's `page.emulateMedia({ reducedMotion: 'reduce' })` and `'no-preference'` before navigation. Verify the same result and usable controls under interruption, including repeated taps.
