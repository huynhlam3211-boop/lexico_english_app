---
name: lexico-ui-ux
description: Design or critique Lexico mobile screens for visual hierarchy, navigation clarity, component consistency and responsive layout. Use for screen proposals, UI refinements and visual reviews of the Stitch prototype.
---

# Lexico UI/UX

Use `shared/routes.js` and `README.md` to locate the screen and follow its entry and exit. Inspect its `code.html`, inline Tailwind theme and matching selectors in `shared/prototype.css`. Use `lexico_design_system.md` for tokens and the live `headerPreview` and `navPreview` routes for component reference. The design document's `components/` paths describe conceptual components. Check computed styles because equivalent utilities can resolve differently across exports.

## Design the screen

- Identify the learner's current goal, the information needed to make the next decision and one clear primary action. Design the actual states the flow needs, such as first visit, selection, empty results, partial progress, feedback and return from an interruption.
- Use the light `#F8F9FD` canvas, white 16px-radius cards, local Nunito Sans and Material Symbols, tangerine `#FF8200` accents and existing bear artwork. Choose text and icon colors for contrast on the actual surface, especially orange fills and gradients. Write concise Vietnamese interface copy with English learning examples. Inspect local images before reuse. Some root-level paths ending in `.png` are folders containing `screen.png`.
- Use the 390px reference frame and 16px gutters. Retain the 64px main header and floating bar, the 48px center review button and 96px content clearance on main navigation screens. Keep session controls where the flow needs them. Scope screen overrides to the specific `body[data-page='…']` and check fixed controls against long Vietnamese labels, safe areas and the last scrollable action.
- Compare rendered states at 360, 390 and 393px with the same fixture, fonts loaded and images decoded. Check the visible focus and selected states, and confirm feedback and destinations are clear with reduced motion.

## Connected learning screens

Open `world`, `map`, `simulation` or `dna` through Home. Inspect the shared word detail panel and control helpers in `shared/journey-ui.js` and the scoped styles in `shared/journey.css`. Compare entry points in `shared/prototype.css` with the original screens.

- For World to Words, use the dictionary and add-word sheet as references for a context preview, a few selectable words and a clear saved state.
- For Personal Knowledge Map, compare the Kingdom node preview with Vocabulary Mastery. Keep the selected concept and its next action readable and expose the same concepts in a compact list.
- For Life Simulation, use conversation details and chat as references. Keep the situation, learner goal and available replies legible when the transcript grows or the keyboard opens.
- For Mistake DNA, use mistake review and answer feedback. Show the pattern, a concrete example and the practice action together, with text labels for both the state and the evidence.

For design-only work, deliver the proposed surface, key states and references to reused components. Apply screen changes when the request includes implementation.
