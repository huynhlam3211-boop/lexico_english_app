---
name: lexico-hci
description: Apply HCI principles to Lexico interaction design and evaluate accessibility or usability. Use for cognitive walkthroughs, accessibility reviews, and learner study plans and findings.
---

# Lexico HCI and accessibility

Define a learner goal, starting state and observable success condition. Use `README.md` and `shared/routes.js` to locate the task and distinguish seeded examples from earned progress. Use an isolated browser context and record viewport, input mode, motion preference and relevant permissions.

## Walk through the interaction

- Check discoverability, recognition, immediate feedback and recovery at each decision. Include an incorrect answer, cancellation or interrupted session where it changes the outcome. Use `shared/core.js` to trace the transient `sheet` and ordinary document navigation when checking Back, Escape, initial focus and focus return.
- Operate icon-only controls by keyboard as well as touch. Check accessible names and selected, pressed or current states where relevant. Inspect focus order and visibility around the fixed navigation and open keyboard. Compare the actual hit areas with the design system's 44–48px button guideline.
- Check rendered contrast, non-color feedback, spoken content with transcripts or text, and a complete path with reduced motion. Try typing a Vietnamese answer with IME composition where Enter submits. For speaking, complete a task using suggestions or typed replies with microphone access unavailable.
- Trace one word from World to Words through the map’s graph and list. Check whether a learner can explain the status, finish Life Simulation without a microphone and undo an inaccurate Mistake DNA decision. Test the scope of session deletion in a disposable profile. See `docs/HCI_DESIGN_RATIONALE.md` and `docs/USABILITY_TEST_PLAN.md` for the decisions and study prompts.

## Gather and report evidence

For a learner study, give participants the goal without naming controls. Decide how to record unassisted completion, wrong turns, assistance, time and post-task comprehension. Identify participant evidence, expert walkthrough observations and hypotheses explicitly.

Report the route and state, reproducible steps, observed barrier, learner impact, severity rationale and a concrete retest criterion. Label untested input modes and devices. Keep evaluation-only requests read-only.
