---
name: lexico-ui-design
description: Design or review Lexico screen layouts, mobile spacing, typography, color and shared visual components against the Stitch export.
---

# Lexico visual design

Locate the screen through `shared/routes.js`. Inspect its `code.html`, inline Tailwind theme and the applicable rules in `shared/prototype.css`. Compare computed values with `lexico_design_system.md`. The live component references are `header_components_review/code.html` and `bottom_navigation_component_review/code.html`. The design document's `components/` paths are conceptual here.

- At 390px, use a 358px column with 16px gutters. Preserve the 393px writing and chat frames and the narrower viewport constraints. Check fixed elements against the content column, safe area and last scrollable action.
- Match the light #F8F9FD canvas, white 16px-radius cards, subtle elevation, Nunito Sans and Material Symbols. Check rendered sizes since utility names can map to different values across exports. Use the design document's tangerine palette and continuation gradient.
- For main navigation, use the 64px header and floating 64px bar with 96px content clearance. Keep the five icons visually unlabeled, with accessible names and a 48px orange review button in the center. Preserve session-specific headers and controls.
- Reuse local assets. Some paths ending in `.png` are folders containing `screen.png`. Other images live in `shared/images/` and `new_material/`. Check the actual image before substituting a similarly named bear or logo.

For visual comparisons wait for fonts and images, use matching learner state, and compare at 360, 390 and 393px. Check accented Vietnamese wrapping and icon glyphs. Report differences outside the requested scope separately.
