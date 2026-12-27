# Lexico 2.0 design rationale

## The learner’s task

A Vietnamese-speaking learner sees a cup at a café. They want to know the English word, use it in an order and remember what went wrong. One saved word connects the photo, notebook, map, dialogue and correction history. The learner can check how often they have used it independently and how many sentences they have repaired. These are design intentions to evaluate in the [five-person study](USABILITY_TEST_PLAN.md).

The original five destinations retain their order. A single photo on Home leads to discovery. Three adjacent links support return visits directly to the map, role play or error history. The existing dictionary, vocabulary mastery, speaking and review screens offer contextual entry points. Profile contains data management and the Premium demonstration.

## Choices the learner can see

| Design consideration | Decision | What to observe |
| --- | --- | --- |
| Fitts’s Law | Give each numbered pin a 44 px circle and an equivalent text button below the image. Use 48 px primary actions and large pronunciation buttons. | Count missed taps, especially on adjacent detections. Check whether learners switch to text when a pin is hard to reach. |
| Hick’s Law | Start with three labeled sample objects. Show at most five distinct detected words. Recommend a situation from the selected word and offer the other scenarios separately. | Can learners start an appropriate conversation without comparing all six options? |
| Gestalt proximity and similarity | Keep IPA and audio beside the headword. Group nodes around a topic label. Reuse the same text grouping in the list and the same definition component after discovery. | Ask learners which words belong together and which ones are saved. |
| Progressive disclosure | Introduce the role, difficulty and goal before the first turn. Keep sample replies, other occurrences of a pattern and deletion controls behind disclosure buttons. | Can a learner get help and return to the same task without losing their place? |
| Cognitive load | Show one question, a three-turn progress label and a short goal. Keep the transcript available and defer corrections to the end. | Observe rereading, lost context and attempts to find feedback too early. |

The [Lexico design system](../lexico_design_system.md) informs the use of Nunito Sans, Material Symbols, bear artwork, soft backgrounds and orange actions. Dark lettering on orange improves legibility. The new screens use a 393 px maximum frame with flexible rows and 16 px gutters. A short entrance animation distinguishes a new turn or result. Reduced motion removes those transitions. A photograph gives the scene context, while the role and learning goal remain available as text.

## Interaction review

The following checks apply [Jakob Nielsen’s usability heuristics](https://www.nngroup.com/articles/ten-usability-heuristics/) to specific decisions in the prototype.

| Principle | Application |
| --- | --- |
| Visible status | Permission requests, image processing, microphone state, the selected word, turn count and saved progress have visible feedback. |
| Familiar language | Vietnamese controls surround English prompts. Everyday tasks such as ordering a drink give the learner a reason to use the word. |
| Learner control | Cancel the camera, edit dictated text, resume a conversation, ignore an inaccurate suggestion, undo a decision or delete a session. |
| Consistency | Use the existing history, speech, dialog and saved-word helpers. Keep the five navigation destinations and orange primary action. |
| Error prevention | Saving changes the action to opening the map. Duplicate saves leave the existing note intact. Confirmation explains which data will be lost. |
| Recognition | The sample, numbered word buttons, topic labels, example phrases and original question keep relevant cues visible. |
| Efficiency | Search in either language, use a keyboard, open the list, follow a topic recommendation or replay a completed session. |
| Minimal presentation | Show the selected word’s next action. Group repeated mistakes and initially show a single example for each pattern. |
| Recovery | Denied camera access leaves upload, sample and search available. A failed correction keeps the input editable and offers the reference sentence. |
| Contextual help | Explain how to pan the graph, what a plus sign means, how each error can be corrected and what the demo can assess. |

## Learning evidence and trust

- A saved word starts with its own history. The illustrative totals in older screens never supply simulation evidence.
- Personalization uses the current word, saved topic, unresolved corrections, flashcard difficulty and previous use. A missing history leads to an authored starting word. All 77 built-in entries have a topic. Personal words outside those topics can still be reviewed with flashcards.
- A completed session contributes at most one independent use per word. The submitted turn must contain the target and a contextual cue, have no detected issue, and have received no displayed answer hint. A copied or assisted reply still lets the learner finish the interaction.
- One use leads to “Đã vận dụng”. Two such sessions lead to “Vận dụng tốt”. An unresolved confirmed issue takes priority. These labels summarize practice evidence and have no validated proficiency scale.
- In a café, “I wants coffee” triggers an agreement check. “I want coffee” can invite a politeness suggestion. Only the former offers error confirmation. The learner can inspect the original and proposed wording before deciding.
- Mistake DNA groups confirmed patterns, counts occurrences and records dated attempts. A corrected sentence and a later unassisted use have separate counters. Removing the underlying session also removes its contribution. The correction task compares with a reference answer and acknowledges other valid possibilities.

## Accessibility and evaluation

[WCAG 2.2](https://www.w3.org/TR/WCAG22/) Level AA guides implementation. The following are targeted checks. A full conformance evaluation would also require assistive technology, user testing and broader coverage.

| Criteria | Application and verification |
| --- | --- |
| 1.1.1, 1.3.1, 1.4.1 | Numbered markers have text equivalents. Headings and labels distinguish the original and corrected sentence independently of color. |
| 1.4.3, 1.4.10 | Review contrast on the image overlay, map and action surfaces. Check document overflow, text wrapping and controls at 360, 390 and 393 px. An additional run checked 320 CSS px reflow. Include magnification in further device testing. |
| 2.1.1, 2.4.3, 2.4.7, 2.4.11 | Use native buttons and links, visible focus rings, scroll margins, keyboard activation and Escape in sheets. Move focus to the new turn or changed content after an action. |
| 2.5.7, 2.5.8 | Give graph users arrow keys, zoom buttons, reset and a grouped list. Provide a second way to select objects when pins overlap. |
| 3.3.1, 3.3.3, 4.1.2, 4.1.3 | Name icon controls, expose pressed state, announce loading or errors and offer a recovery action. Dictation always leaves an editable response before submission. |

See [test results](TEST_RESULTS.md) for measured coverage and [limitations](KNOWN_LIMITATIONS.md) for the distinction between model output, authored material and user evidence.
