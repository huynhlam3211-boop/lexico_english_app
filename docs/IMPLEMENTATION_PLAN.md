# Lexico 2.0 implementation plan

## Scope and baseline

Use REQUIREMENTS.md as the acceptance contract. Retain static HTTP, the existing five main destinations, Vietnamese controls, local fonts and artwork, and the two storage keys. The baseline has 50 registered documents and 13 Chrome scenarios. The repository contains scripted speech, rule-based writing, and no remote recognition service or identifiable Premium checkout. Provide an explicitly simulated purchase in Profile with confirmation, cancellation and a local receipt. Keep billing and credentials out of scope.

## Delivery sequence

1. **Evidence and content.** Extend the existing dictionary without shifting seeded indices. Reuse canonical names and notebook collections. Store per-session replies, pending and confirmed flags, correction attempts and timestamps inside the existing learner record. Derive mastery from unique successful attempts. Check old data, repeat actions, dismissals and failures to save.
2. **Discovery.** Add a Home entry and a World to Words document with a selectable sample scene, typed fallback, camera preview, capture and file decoding. Use a lazy local detector for supported objects. Stop streams and release image data on cancellation and exit. Check permission denial, invalid uploads and repeat saves.
3. **Connections.** Build a topic graph and equivalent list using the same searchable set and detail component. Connect vocabulary to relevant role plays and existing flashcards. Check drag, zoom, keyboard, empty state and the word saved in step 2.
4. **Application.** Author six scenarios with goals, levels, characters, branching turns, optional speech recognition, editable text, hints, replay and targeted feedback. Commit each turn once. Distinguish supported responses, independently demonstrated usage, suggestions and corrections. Verify all six branches and interrupted sessions.
5. **Improvement.** Let learners confirm or dismiss proposed corrections. Group confirmed examples by pattern, show dates, original and corrected text, practice the relevant sentence, then revisit the map and simulation. Provide confirmed deletion and verify that unrelated progress survives scoped removal.
6. **Integration and quality.** Align routes, README and inventory assertions. Run the existing suite plus deterministic rule tests and end-to-end checks from Home through recovery after restart. Inspect screenshots, accessibility, keyboard, reduced motion and overflow at 360, 390 and 393 px. Record defects, fixes, measured results, limits and a five-participant study protocol.

## Acceptance evidence

The critical case saves a word once, finds it on the map, uses it in the recommended setting, reviews an intentionally incorrect utterance, confirms the correction, retries successfully and verifies the evidence after reopening. Also check first use without hardware, unsupported inputs, valid sentences, repeat errors, deleting data, and Back or refresh after completion. Classroom participant work belongs to the study plan.
