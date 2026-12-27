
# Lexico 2.0 — Master Product Requirements

## 1. Project Objective

Transform the existing Lexico application into an
innovative, premium, human-centred English learning
application for the IT158IU HCI university project.

Preserve existing essential functionality, architecture
and brand identity.

## 2. Core Innovation

Create a continuous personalized learning ecosystem:

Discover → Connect → Apply → Identify Mistakes → Improve

All four features must share learning data and operate
as one coherent experience.

## 3. World to Words

- Camera capture and image upload.
- Object recognition and interactive object selection.
- English vocabulary and Vietnamese definitions.
- IPA pronunciation and audio playback.
- Contextual example sentences.
- Related vocabulary recommendations.
- Save discovered words to Knowledge Map.
- Duplicate prevention.
- Camera permission handling.
- Loading, empty and error states.
- Accessible alternatives to camera interaction.

## 4. Personal Knowledge Map

- Interactive semantic vocabulary graph.
- Topic-based vocabulary clusters.
- Meaningful relationships between words.
- Zooming, panning and node selection.
- Search and filtering.
- Vocabulary details and pronunciation.
- Mastery tracking based on learning evidence.
- Personalized practice recommendations.
- Accessible list-view alternative.
- Automatic synchronization with World to Words.

## 5. Life Simulation

Create immersive English conversation scenarios:

- Coffee Shop
- Airport
- Job Interview
- Academic Presentation
- University Classroom
- Group Discussion

Requirements:

- Realistic characters and contextual dialogue.
- Branching conversations.
- Learning objectives and difficulty levels.
- Contextual hints.
- Text input and optional voice interaction.
- Integration with previously learned vocabulary.
- Post-session feedback.
- Grammar and vocabulary error identification.
- Transfer confirmed errors to Mistake DNA.
- Update vocabulary mastery after successful practice.
- Scenario replay.

## 6. Mistake DNA

- Personalized language error profile.
- Recurring mistake detection.
- Grammar and vocabulary error categorization.
- Sentence structure and contextual usage analysis.
- Original sentences and corrected versions.
- Clear explanations of mistakes.
- Mistake frequency and learning history.
- Personalized practice exercises.
- Improvement tracking.
- Recommended Life Simulation scenarios.
- Dismiss inaccurate feedback.
- Manage and delete personal learning data.
- Synchronize successful practice with Knowledge Map.

Distinguish actual errors from stylistic suggestions.

## 7. Shared Data Architecture

Create or extend shared models for:

- Vocabulary
- Semantic relationships
- Mastery
- Learning activities
- Simulation sessions
- Mistake records
- Personalized exercises
- User progress

Ensure persistence, consistency, privacy and
duplicate prevention.

Reuse existing storage and state management.

## 8. UI/UX Quality

Deliver a distinctive, premium mobile experience.

- Consistent design system.
- Strong visual hierarchy.
- Professional typography.
- Meaningful micro-interactions.
- Smooth and purposeful animations.
- Responsive layouts.
- Intuitive navigation.
- Accessible interaction.
- Clear loading, empty and error states.

Avoid generic AI-generated dashboard aesthetics,
excessive gradients and unnecessary visual clutter.

## 9. HCI Requirements

Apply relevant principles:

- Nielsen's usability heuristics.
- Fitts's Law.
- Hick's Law.
- Gestalt principles.
- Progressive Disclosure.
- Cognitive Load reduction.
- WCAG 2.2 AA where applicable.
- User control and freedom.
- Error prevention and recovery.

Preserve the premium membership purchase flow.

## 10. AI Integration

Inspect existing AI integrations before adding services.

If external APIs are unavailable, implement clearly
labeled functional demo alternatives.

Never fabricate AI recognition or assessment results
and present them as real.

Never expose API keys in frontend code.

Do not introduce paid services without approval.

## 11. End-to-End Acceptance Criteria

The following complete learning journey must work:

1. Discover an object using World to Words.
2. Save the discovered vocabulary.
3. Find the vocabulary in Knowledge Map.
4. Enter a relevant Life Simulation.
5. Practice the discovered vocabulary.
6. Receive contextual learning feedback.
7. Review identified mistakes in Mistake DNA.
8. Complete personalized practice.
9. Verify vocabulary mastery updates.
10. Verify data persists after restarting.

Existing essential functionality must remain working.

## 12. Autonomous Execution Protocol

Read AGENTS.md and discover available repository skills.

Select and use relevant skills automatically.

Before implementation:
- Inspect the entire relevant codebase.
- Establish a baseline by running available checks.
- Create an implementation plan.
- Create PROGRESS.md with a task checklist.

During implementation:
- Complete all requirements in dependency order.
- Reuse existing components and architecture.
- Update PROGRESS.md after each completed task.
- Run relevant tests after each implementation phase.
- Inspect rendered interfaces when tools are available.
- Identify and fix reproducible issues.
- Rerun tests after fixes.
- Continue to the next task automatically.

Do not stop after completing only one feature.
Do not stop merely after creating a plan.
Do not require approval for routine implementation
decisions within the defined project scope.

If a non-critical requirement is blocked, document
the blocker and continue with independent tasks.

Request approval only when necessary for:
- Paid services.
- Credentials or secrets.
- Destructive or irreversible operations.
- Major architectural changes outside project scope.

Never bypass security or permission restrictions.

## 13. Quality Assurance

Run all applicable:
- Unit tests.
- Integration tests.
- End-to-end tests.
- Linting.
- Type checking.
- Production builds.
- Accessibility checks.
- Responsive layout checks.
- Regression tests.

Add meaningful tests for new functionality.

Do not weaken or remove tests merely to make them pass.

Repeat the test-fix-retest cycle until acceptance
criteria are satisfied or a genuine blocker remains.

Never report unexecuted tests as passed.

## 14. Final Deliverables

- Fully integrated Lexico application.
- PROGRESS.md
- docs/IMPLEMENTATION_PLAN.md
- docs/HCI_DESIGN_RATIONALE.md
- docs/TEST_RESULTS.md
- docs/USABILITY_TEST_PLAN.md
- docs/KNOWN_LIMITATIONS.md

Prepare usability testing tasks for five real
participants according to the HCI assignment.

Do not fabricate participants, academic references,
user feedback or usability testing results.

## 15. Definition of Done

The project is complete when:

- All feasible mandatory requirements are implemented.
- All four features are interconnected.
- Existing essential functionality is preserved.
- Applicable tests and production builds pass.
- Rendered interfaces have been reviewed where possible.
- Documentation reflects actual implementation.
- Simulated functionality is clearly identified.
- Remaining limitations and blockers are documented.

Do not declare completion while feasible mandatory
requirements remain unfinished.
