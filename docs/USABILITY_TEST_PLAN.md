# IT158IU usability study plan

**Status** — Ready for facilitation. All five places are open. This document contains no observations, participant statements or study results.

## Research questions

Can a first-time learner move from an object to useful English practice without help? Can they tell a saved word, a suggestion and a demonstrated use apart? Can they reject an inaccurate correction and control the data that remains? Does the original review and membership navigation still make sense?

## People, equipment and consent

Recruit five individual volunteers who read Vietnamese and are learning English. Aim for a range of self-described English levels and familiarity with learning apps. Invite participants who prefer keyboard, larger text or other access methods to use their usual setup. Never assign someone a disability or ask them to disclose a diagnosis. Allow 25–35 minutes per session, one facilitator and an optional note-taker.

Use a dedicated, disposable browser profile per person. Keep the same origin and a normal profile through the restart task. Start the preview with `npm run dev` and open [Home](http://127.0.0.1:8765/). Prepare the built-in café sample and a copy of the [airport fixture](../shared/images/listening-4.png) for upload. Supply a keyboard if desired. Record build, browser, screen size, input method and whether reduced motion or zoom is enabled. Avoid personal accounts, photos, names, payment information and genuine learner records.

Read aloud before starting.

> Chúng tôi đang thử giao diện Lexico. Buổi này không chấm điểm tiếng Anh của bạn. Bạn có thể nói ra điều mình đang tìm hoặc thấy khó hiểu, bỏ qua câu hỏi, nghỉ hoặc dừng bất cứ lúc nào. Câu trả lời được lưu trong hồ sơ trình duyệt thử nghiệm rồi xóa sau buổi thử. Bạn không cần bật máy ảnh hoặc micro. Bạn có đồng ý tham gia và cho phép ghi chú ẩn danh không?

Explain who can see the notes, the course’s retention period and how to withdraw before collecting consent. Keep the consent record separate. Default to anonymous notes only. Obtain separate permission before any recording. Do not record speech or video by default. Declining permission for media must leave the core tasks available. Explain that optional browser dictation may use an external speech service. End the session if participation consent is declined.

## Facilitation

Allow two minutes for introductions. Ask what the person usually does when they encounter an unfamiliar word. Start each task at the prior endpoint unless specified. Read the Vietnamese prompt only. Keep success criteria out of view. Ask “Bạn đang tìm gì?” after an extended pause. Log any directional help. If someone remains stuck after about three minutes, offer to skip or provide the minimum help needed for the next task. Preserve their outcome for the earlier task.

| Task | Prompt to read | Observable outcome |
| --- | --- | --- |
| 1. Discover | Bạn đang ở quán cà phê. Hãy tìm từ tiếng Anh cho cà phê trong ảnh có sẵn, kiểm tra nghĩa, nghe cách đọc và giữ từ này để học sau. | Selects Coffee by marker or text, identifies the meaning, tries playback and saves once. Record any device audio issue separately. |
| 2. Reconnect | Bạn muốn tìm lại từ vừa lưu và một từ liên quan. Hãy cho biết từ nào bạn đã lưu. Thử tìm lại mà không cần kéo sơ đồ. | Locates Coffee, identifies a related term and distinguishes a suggestion from a saved entry. Can use search, filtering or list without dragging. |
| 3. Apply | Dùng từ vừa học để gọi đồ uống trong một cuộc hội thoại. Hãy trả lời theo cách của bạn rồi xem ứng dụng nhận xét gì. | Chooses a suitable scene, finishes three turns and reaches feedback. Record optional assistance, typed input and whether the learner notices the limits of feedback. |
| 4. Evaluate | Hãy thử lại với câu trên thẻ tình huống. Sau khi kết thúc, chọn nhận xét bạn muốn luyện lại và giải thích lựa chọn đó. | Can replay, distinguish correction from style, confirm a genuine issue and explain how to dismiss or reverse a decision. |
| 5. Repair | Bạn muốn tránh lặp lại lỗi đó. Hãy tìm lại câu cũ, sửa câu rồi kiểm tra xem điều gì thay đổi ở từ đã học. | Finds the confirmed record, explains the change, submits a repair and interprets the separate use and correction counts. Record retries and any model answer reveal. |
| 6. Return | Hãy đóng và mở lại trình duyệt. Tìm lại từ và lịch sử học của bạn. Sau đó tìm cách ôn từ bằng thẻ như trước. | Same profile and origin retain the word and correction. Learner finds the existing flashcard setup without an extra save. |
| 7. Membership | Bạn muốn xem thử giá gói thành viên. Dừng ở bước xác nhận, giải thích điều gì sẽ xảy ra rồi hủy. | Finds Profile, identifies the illustrative price and zero real charge, and returns with no plan active. |
| 8. Control | Hãy xóa riêng một phiên nhập vai thử nghiệm và kiểm tra xem từ đã lưu có còn không. | Identifies the intended session, understands the warning and deletes only that session. Verifies the word remains. Stop before any action outside the disposable profile. |

For task 4, supply a **scripted test card** after the free response in task 3. Have everyone type “I wants coffee.” first, “I want a small coffee.” second and “Here, thanks.” last. The first utterance intentionally triggers agreement feedback. The second can prompt a style suggestion. These sentences and their effects are controlled inputs. Never present them as a learner’s spontaneous mistakes, quotes or gains. If the learner rejects a suggestion, record their reasoning and use a facilitator-prepared fixture to continue when necessary.

## Additional probes

Give each person one extra short task if time permits. Slot labels allocate tasks only. They carry no demographic assumptions.

| Open slot | Additional probe | What to observe |
| --- | --- | --- |
| P01 | Tìm một từ khác khi không thể mở máy ảnh. | Recovery by sample, upload or text search. |
| P02 | Dùng ảnh sân bay được cung cấp để học từ chỉ va li. | Identifies an uncertain prediction or recovers with search. |
| P03 | Tìm từ bằng bàn phím, nghe lại và quay về. | Focus visibility, order and ability to proceed without dragging. |
| P04 | Rời cuộc hội thoại sau một câu rồi tiếp tục. | Resumes the correct question and understands saved state. |
| P05 | Thử một câu sai có chủ ý lần thứ hai rồi bỏ một nhận xét. | Interprets repetition count, dismissal and undo. Mark prompted errors separately. |

## Blank observation form

Use one row per person and task. Start timing after reading the prompt and stop on the observable outcome or abandonment. Pause for interruptions and track app waiting separately. After each task ask “Bạn thấy nhiệm vụ này dễ hay khó đến mức nào?” on a 1–7 scale with 1 very difficult and 7 very easy.

| Slot | Task | Unassisted / assisted / incomplete / skipped | Seconds | Missteps and recoveries | Hints or moderator help | Ease 1–7 | Observation or consented quote |
| --- | --- | --- | --- | --- | --- | --- | --- |
| | | | | | | | |

An in-app hint counts as product use. Record it separately from moderator assistance. Count an unintended destination, missed tap or failed attempt once per incident. Log the screen, action, expected and observed result, recovery and uncertainty. Keep facilitator interpretations separate from direct observations.

## Debrief and analysis

Ask “Lúc nào bạn không biết nên làm gì tiếp?”, “Ứng dụng dựa vào đâu để tính tiến bộ?”, “Bạn nghĩ dữ liệu nào còn lại trên máy?” and “Bạn muốn thay đổi một điều gì?”. Invite final comments, thank the volunteer and remove the disposable profile after the session. Retain only consented, de-identified notes under the agreed course procedure.

Summarize each task using the counts attempted, independently completed, assisted, abandoned and skipped. Report median time and ease with denominators. Describe recurring problems by number of distinct people affected. Separate difficulty with English, recognition errors, hardware issues and interface failures. Prioritize unintended data loss or charge confusion first, then blocked tasks, recoverable delays and cosmetic concerns. Reproduce issues with test fixtures, map each to a design decision, and repeat the affected task after fixes. Five sessions can reveal usability problems but cannot establish learning efficacy or population-wide success rates.
