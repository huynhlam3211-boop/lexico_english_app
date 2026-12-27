# Lexico 2.0 scope and limitations

## Image recognition

- The café sample uses three hand-placed labels, identified as “Ảnh mẫu”. A camera capture or uploaded file uses actual on-device inference. The UI describes machine results as suggestions and requires a deliberate save. It never substitutes the sample’s labels after an inference failure.
- Supported uploads are JPEG, PNG and WebP up to 12,000,000 bytes. Lexico scales the longer edge to at most 1,100 pixels. The detector considers up to 20 predictions at a 0.42 threshold. It displays up to five distinct labels with suitable local vocabulary and practice content. A missing prediction can mean the subject is outside the model or dictionary. Objects can overlap or be misidentified. Use the text buttons, search, dictionary or a clearer photograph.
- The camera requires browser support, a secure context such as loopback and user permission. The app stops the preview when canceled, captured or left. No image, video or audio recording is stored in the learner record. The first real detection loads a model and a WebAssembly runtime locally. Slower devices can pause during inference. Use the sample or word search if the runtime is unavailable.
- The project includes about 24 MB of vision assets, including both WebAssembly variants. Keep the static paths and binary files intact on deployment. The runtime comes from [MediaPipe Tasks Vision 0.10.21](https://www.npmjs.com/package/@mediapipe/tasks-vision/v/0.10.21) and the model is Google’s [EfficientDet Lite0 INT8 v1](https://storage.googleapis.com/mediapipe-models/object_detector/efficientdet_lite0/int8/1/efficientdet_lite0.tflite). See the [MediaPipe detector guide](https://developers.google.com/edge/mediapipe/solutions/vision/object_detector?tab=Web) and [bundled license](../shared/vendor/vision/LICENSE). The sample photos and illustrations come from the existing project.

## Language practice

- Six authored situations have three turns, two possible middle prompts based on the opening response, and a closing question. A learner can type any reply. Characters follow the script even when a reply is unexpected. Difficulty and vocabulary topics are editorial choices.
- The assistant checks selected English patterns and scenario cues locally. It can miss genuine mistakes or flag correct language. Corrections and stylistic suggestions appear in the Life Simulation result.
- The map shows independent use across completed sessions and incorporates previous flashcard ratings. These indicators cannot establish fluency or long-term retention. The journey adds no simulated XP, paid benefits or automatic Kingdom unlocks. The original lessons retain their existing progression and illustrative starting values.
- The built-in dictionary has 77 entries. Personal definitions are preserved. An arbitrary personal entry may lack IPA, a tailored example, semantic neighbors or a role play. It remains accessible in the list and existing flashcards.
- Speech playback uses existing local clips where available and browser speech synthesis otherwise. Voices vary by device. Optional dictation can use the browser provider’s service and may require connectivity. Learners can decline it and type or choose an editable suggestion. Lexico sends no prompts or images to an external AI API.

## Persistence, control and membership

A single local browser profile holds a learner’s data in plain text. Keep the same origin, including port, when reopening. Private browsing, clearing site data, changing the origin or running out of storage can affect persistence. There is no account, server backup or cross-device sync. Use a dedicated profile on shared machines and avoid entering sensitive information. Submitted turns persist. Unsent text, an open camera and view-only choices such as zoom are transient.

Profile → **Xóa dữ liệu học trên máy** offers a full Lexico reset. This removes both learner keys, including vocabulary, simulations, lesson work, drafts and the demo plan. It leaves other applications’ keys alone. Deletion requires confirmation and cannot be undone. A stale journey tab warns before overwriting a changed record.

The supplied route inventory and source contained no identifiable membership checkout. Profile therefore includes a local demonstration with illustrative monthly (49,000 ₫) and annual (399,000 ₫) choices, review, cancellation, confirmation and a zero-charge receipt. The simulated selection persists until canceled or reset. No card details, charges, automatic renewal, authentication or external billing are involved. Production prices and entitlements remain unspecified.

## Verification limits

[Automated tests and visual review](TEST_RESULTS.md) cover desktop Chrome with mobile emulation. Camera permission and capture used controlled browser inputs. Physical cameras, live microphone recognition, voice quality, other browser engines and screen reader operation on actual devices still require hands-on evaluation. Automated accessibility results cannot establish full WCAG conformance. The [five-participant protocol](USABILITY_TEST_PLAN.md) is prepared for real sessions. No participants were recruited or tested by this implementation.
