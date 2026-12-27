# Lexico 2.0 verification report

**Run date** — 27 December 2026, Windows, Node 24.14.0, Google Chrome 159.0.8154.113, Playwright Core 1.66.0, sirv 3.0.2 and axe-core 4.10.3. Browser checks used isolated profiles and local HTTP servers. No personal profile data was used.

## Reproduction

From the repository root with Node 20+ and Chrome installed, use the locked development dependencies.

```powershell
npm.cmd ci
npm.cmd test
npm.cmd run test:a11y
```

The functional suite launches its own preview. Leave `LEXICO_URL` unset for a self-contained run. Use `npm.cmd run dev` for a separate manual preview at [Home](http://127.0.0.1:8765/). See the [README walkthrough](../README.md) for the sample café route.

| Check | Result and scope |
| --- | --- |
| Original baseline | 13/13 scenarios passed before feature changes. The route inventory contained 50 registered pages. |
| Expanded functional suite | 19/19 passed. Three model tests, a browser restart test and 15 Chrome scenarios including all original flows. |
| Inventory | 54 registered pages, 245 anchors, 248 buttons, 10 inputs, 95 images and 14 navigation bars. No inventory problems reported. The retired Learning Hub redirect remains outside the registry. |
| Mobile accessibility and layout | The separate audit passed across 12 states at 360, 390 and 393 × 844 CSS px. No confirmed axe violations, document overflow, unexpected off-screen controls or failed requests in these 36 cases. |
| Additional layout checks | An exploratory run at 320 and 768 × 844 covered another 24 state/width combinations with no reported violations, overflow or failed responses. The permanent audit uses the three repository widths. |
| Source checks | `node --check` parsed 24 first-party scripts in shared and tests. `git diff --check` found no whitespace errors in tracked changes. All registered routes are listed in the README. |
| Repository skills | The skill-creator validator accepted all eight local skills. The four project guides now reference the implemented flows. Invocation names are listed in [AGENTS.md](../AGENTS.md). |
| Lint, static types and production build | No such scripts or TypeScript build are configured. The app serves the HTML, CSS, scripts, fonts and model directly. These checks are inapplicable. |

## End-to-end acceptance

[Discovery and restart](../tests/discovery.cjs) used a real local detector, the repository’s airport image and a temporary persistent Chrome profile. [Browser scenarios](../tests/prototype.cjs) also exercise the labeled café fixture and a second attempt.

| Requirement | Observed result |
| --- | --- |
| 1. Discover | Uploading the airport image produced a selectable Suitcase marker. The separate sample path used the Coffee marker. |
| 2. Save | A deliberate save persisted the word. Reopening an existing term showed the map action. The model test preserved notes and checked case-insensitive duplicate prevention with a single daily increment. |
| 3. Find | The map showed the saved term. Vietnamese search, 120% zoom and keyboard activation in list view worked. |
| 4. Choose a scene | Suitcase opened Airport. Coffee opened Coffee Shop. |
| 5. Practice | A three-turn airport exchange included “I has one suitcase.” and “Where can I collect my suitcase?”. Reloading the café session retained the branch and question. |
| 6. Receive feedback | A rule proposed the agreement correction. The separate style suggestion for a direct request could not be confirmed as a mistake. |
| 7. Review | Confirmed issues appeared in Mistake DNA. Repeated agreement issues grouped together. Dismissing one changed the count. |
| 8. Improve | The airport rewrite “I have one suitcase.” succeeded. The café test retained a failed attempt followed by a successful repair. |
| 9. Verify mastery | The map distinguished independent use from a correction. Three assisted turns yielded zero independent uses. |
| 10. Restart | The test closed Chrome and reopened the same profile and origin. The map showed Suitcase, one independent use and one repaired sentence. One session remained and its saved record contained no image or blob URL. |

## Additional verification

- [Model tests](../tests/journey.cjs) exercise both branches of all six situations, the final-turn guard, all 77 vocabulary mappings, legacy notes and drafts, valid questions, context and multiple issues. Updated checks reject incidental word fragments and repeating the target alone. The focused model and restart run passed all four checks after the final context adjustment.
- Each of the six rendered scenarios was also completed through its hints. An exploratory run exercised style feedback, undo, replay, single-session removal and the map’s handoff to the existing flashcard setup.
- Permission denial, corrupt JPEG input, no speech recognition and a blank camera frame all offered recovery. The camera path used a canvas-generated stream and verified that its video track ended after capture. The browser test filtered exactly the detector’s XNNPACK CPU startup notice written to stderr. Model predictions came from the bundled detector.
- Scoped removal preserved vocabulary. Escape canceled removal. An isolated full reset cleared both Lexico keys and kept an unrelated key. A second open tab was prevented from restoring the deleted record. A simulated failed storage write rolled back the attempted save. Multi-topic filtering, no matches, filter reset, arrow-key panning and recentering also worked.
- The Profile demonstration supported canceling before confirmation, a zero-charge receipt and retained activation after reload. A separate check activated the annual plan, canceled it and verified its removal after reload.
- Existing regressions cover classroom lessons, rewards, streaks, Kingdom, dictionary, flashcards, mistake review, listening, speaking, writing, topic selection, statistics, profile and history. The route count and translated assistant close-button locator reflect the updated UI.
- Playwright MCP opened the local preview, followed the World to Words link from the accessibility snapshot and captured `test-results/mcp/lexico2-world.png` at 390 × 844. Its diagnostics reported no console errors or failed requests in that check.

## Visual and accessibility review

[The repeatable audit](../tests/accessibility.cjs) covers Home, discovery, single and multi-topic graphs, list, situation choice, scene introduction, chat, feedback, error profile, practice and success. It uses reduced motion and the axe tags wcag2a, wcag2aa, wcag21a, wcag21aa and wcag22aa. Axe uses the live page styles with resource preloading disabled to avoid a duplicate relative CSS import probe. The test saves 36 screenshots and `audit.json` in the ignored `test-results/journey/` directory. The scrolling graph and horizontal word strip allow internal scrolling. The document itself must fit.

Manual review included the numbered photo controls, selected list entry, graph, navigation, role photos, chat, original and corrected text, practice and return action. Axe flagged unresolved color checks on Home, graph backgrounds, the hero photograph and text areas for review. Those targets remain in the JSON under `review`. Visual inspection and computed Home colors informed fixes. These checks do not establish full WCAG conformance.

| Finding | Change and recheck |
| --- | --- |
| A selected list row could render light text on white even when the automated scan reported no violation. | Scoped the white background to unselected rows, added a computed-style regression assertion and inspected the selected row again. |
| Several Home labels sat on orange or translucent backgrounds. | Applied dark text to the continuation card and strengthened navigation contrast. Reviewed Home at mobile widths and scrolled to the continuation card. |
| Focus styling appeared on page headings on first paint. | Reserve programmatic heading focus for view changes. Checked subsequent turn and keyboard actions. |
| Color and ordering carried too much of the correction meaning. | Added explicit Vietnamese labels for original and corrected sentences. Reviewed the two states together. |
| A revealed example or incidental substring could overstate practice evidence. | Marked hinted turns as assisted and tightened the contextual token check. Verified evidence with focused assertions and the browser journey. |

Real-device cameras, live speech quality, screen readers and other engines remain outside the automated evidence. The [usability protocol](USABILITY_TEST_PLAN.md) has no participant results. See [scope and limitations](KNOWN_LIMITATIONS.md).
