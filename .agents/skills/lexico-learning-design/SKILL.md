---
name: lexico-learning-design
description: Design Lexico English learning tasks, feedback, practice sequences and explainable personalization using local content and learner evidence. Use when defining learning objectives, exercise fixtures or recommendation rules.
---

# Lexico learning design

Define the learner's real-world English goal, the language target, an observable success condition and the next chance to recall or transfer it. Specify a plausible starting level, acceptable responses, what earns feedback, how a learner retries and what carries into review. Use Vietnamese for guidance and short, natural English for examples and tasks. Accept common English variants when they meet the objective. Grade exact form only when form is the target.

## Ground decisions in local evidence

- Use `shared/vocabulary.js` for dictionary entries, personal words and saving to a collection. Use `shared/words.js` for due dates, ratings, selected decks and mistake practice. Its due and weak helpers include seeded entries, so check the underlying `saved`, `schedule` and `weak` records before citing personal evidence.
- Read `shared/listening-data.js` and `shared/listen.js` for level-tagged audio, transcripts and settled answers. Read `shared/learn.js` for grammar practice and question-level errors and `shared/write.js` for prompts and rule-based feedback. `shared/speak.js` uses scripts and saves session summaries. Completion, XP and turns measure activity. Keep knowledge claims tied to actual responses and the support used.
- Propose deterministic rules that work with fresh and older `lexico.prototype.v1` records. For each recommendation, name the evidence, how it changes the recommendation and what to offer when data is missing. Distinguish unknown, saved, due and independently recalled states where relevant. Let the learner choose another practice target. Keep content and personalization local.

## Connected practice

| Feature | Content and evidence |
| --- | --- |
| World to Words | Keep the labeled sample in `shared/world.js` distinct from detector suggestions. Use canonical vocabulary and preserve personal definitions when adding an entry. Saving a word establishes exposure. |
| Personal Knowledge Map | Maintain topic words in `shared/scenarios.js` and meaningful phrase links in `shared/journey.js`. Check the next action against `Journey.evidence`, flashcard difficulty and any outstanding confirmed corrections. |
| Life Simulation | Pair a goal with plausible branches and editable replies. Check `Journey.prompt`, `answer` and `inContext` against both branches. Opening examples marks the turn as assisted. Count independent usage at most once per completed session and word. |
| Mistake DNA | Check the assessment rules with correct English as well as intentional errors. Keep style suggestions separate. Only confirmed patterns enter `shared/dna.js` practice. Check grouped frequency, dismissal and undo, and distinguish rewriting a sentence from using the word independently. |

For planning, deliver the proposed learning loop, example fixtures, feedback rules and evidence of success.
