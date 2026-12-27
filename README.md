# Lexico

Bản mẫu HTML, CSS và JavaScript gồm 51 màn hình ứng dụng và 2 trang xem trước thành phần đang được sử dụng. [index.html](index.html) mở thẳng [Trang chủ](trang_ch_th_n_i_b_t_variant_2/code.html). Learning Hub tạm ngừng sử dụng và chuyển hướng đến Learning Kingdom.

## Chạy tại máy

Từ thư mục ngoài đang mở trong VS Code, khởi động máy chủ chỉ trên máy này bằng PowerShell.

```powershell
python -m http.server 8765 --bind 127.0.0.1 --directory ".\stitch_lexico_ui_design_system"
```

Nếu terminal đang ở thư mục có `index.html`, bỏ phần `--directory` và đường dẫn sau nó. Có thể dùng `py` thay cho `python` trên Windows. Mở [http://127.0.0.1:8765/](http://127.0.0.1:8765/). Nếu máy chủ đã chạy, chỉ cần mở liên kết. Dùng Ctrl+C trong terminal chạy máy chủ để dừng.

Dùng HTTP để các trang cùng truy cập dữ liệu, tệp âm thanh và video. Đổi tên máy hoặc cổng sẽ tạo vùng lưu trữ khác trong trình duyệt. Để thử từ đầu mà vẫn giữ công việc đang học, dùng một cửa sổ ẩn danh mới. Ứng dụng không cần cài gói Node hoặc biên dịch.

## Trải nghiệm Lexico 2.0

1. Trên Trang chủ, mở **World to Words**. Chọn Coffee từ ảnh mẫu rồi lưu. Nếu muốn thử nhận diện thật, chọn **Tải ảnh** với [ảnh sân bay](shared/images/listening-4.png) và kiểm tra gợi ý Suitcase trước khi lưu. Có thể tự tìm từ bằng tiếng Anh hoặc tiếng Việt.
2. Mở **Bản đồ từ**. Tìm “cà phê”, nghe phát âm rồi chọn **Luyện tại Coffee Shop**. Có thể kéo sơ đồ, dùng phím mũi tên hoặc chuyển sang danh sách.
3. Để kiểm thử phản hồi, nhập `I wants coffee.` rồi trả lời hai lượt tiếp theo, chẳng hạn `I prefer black coffee.` và `Here, thanks.`. Xem gợi ý sửa và lý do ngay trên màn hình kết quả.
4. Chọn **Xem bản đồ** để kiểm tra lượt tự dùng từ hoặc chọn **Thử lại tình huống** để luyện thêm.

Ảnh mẫu dùng các điểm chọn có sẵn. Máy ảnh và ảnh tải lên dùng mô hình trên thiết bị. Sáu tình huống có kịch bản rẽ nhánh và nhận xét theo quy tắc. Trong Hồ sơ, chọn **Xóa dữ liệu học trên máy** nếu muốn đặt lại toàn bộ tiến độ. **Lexico Premium** cho phép thử chọn gói, xác nhận và hủy. Giá chỉ minh họa, không thu tiền.

Xem [tiến độ](PROGRESS.md), [kết quả kiểm thử](docs/TEST_RESULTS.md) và [giới hạn](docs/KNOWN_LIMITATIONS.md).

## Các luồng chính

- Thanh dưới theo thứ tự Trang chủ → Học tập → Ôn tập (nút tròn ở giữa) → Thống kê → Xếp hạng. Nút Học tập mở thẳng Learning Kingdom.
- Learning Kingdom → Present Simple → Video → Theory → Practice → kết quả. Hoàn thành ngữ pháp để mở Everyday Verbs và rương thứ nhất. Hoàn thành ôn từ để mở luyện phát âm. Kết thúc một phiên nói có trả lời để mở Daily Dialogues và rương thứ hai. Hoàn thành một phiên nhập vai về cửa hàng, trường học, sân bay hoặc gặp bạn để mở Mastery Castle. Rương chỉ trả xu một lần.
- Tra từ → Thêm từ vựng → bộ sưu tập → lưu. Từ Trang chủ chọn Xem sổ từ → bộ sưu tập → Ôn tập → Thiết lập → lật thẻ và tự đánh giá → ôn từ quên → kết quả. Thử tìm `Coffee` hoặc tự nhập nghĩa cho một từ mới.
- Luyện nghe → chọn bài → trắc nghiệm → điền từ → chính tả → ghép câu → trắc nghiệm → kết quả. Sau từng câu có phản hồi. Có thể thoát giữa chừng rồi nhấn Tiếp tục học.
- Luyện nói → Explore Topics → chọn chế độ → bắt đầu. Nếu không dùng micro, chọn một câu gợi ý hoặc mở menu ba chấm → Type a reply.
- Luyện viết → đề hôm nay hoặc chọn chế độ và chủ đề → soạn bài → trợ lý → nộp → xem phản hồi → viết lại hoặc hoàn thành. Mở lại bài gần đây từ trang luyện viết.
- Thống kê → lịch, hoạt động, từ vựng, kỹ năng hoặc huy hiệu. Xếp hạng → bạn bè hoặc lộ trình → kết quả tuần → nhận thưởng.

## Phản hồi và chuỗi học tập

- Chạm vào biểu tượng ngọn lửa trên thanh đầu trang hoặc thẻ chuỗi học ở màn hình kết quả để xem 7 ngày gần nhất và mốc tiếp theo. Bản mẫu khởi tạo với chuỗi 7 ngày. Sau đó, mỗi ngày học được tính một lần theo ngày trên thiết bị. Nhận xu hoặc huy hiệu không kéo dài chuỗi.
- Trong bài ngữ pháp và bài hằng ngày, kiểm tra đáp án để xem lời giải hoặc số câu đúng liên tiếp ngay trên nút tiếp tục. Lần đầu vào bài hằng ngày, màn hình kết quả chỉ chấm các câu đã làm từ câu 6. Chọn Làm lại từ đầu để làm cả 10 câu.
- Khi hoàn thành, phần thưởng được lưu trước khi hiển thị hiệu ứng. Tải lại kết quả không cộng thêm XP. Chế độ giảm chuyển động của thiết bị cho xem ngay kết quả tĩnh.

## Cách xử lý liên kết chưa rõ trong bản xuất

- Hai trang Lesson Overview có nội dung khác nhau. `02_lesson_overview` dành cho luyện nghe, còn `02_lesson_overview_present_simple` dành cho ngữ pháp. Các trang kết quả dùng riêng cho từng loại bài.
- Thẻ Học tiếp ở Trang chủ mở mẫu bài điền từ hiện có vì bản xuất không có bài riêng cho nhãn Daily Conversations. Lần đầu tiếp tục từ câu 6/10 theo mẫu. Xem lại bắt đầu từ câu 1. Khi đã xong, Học tiếp đưa về Học tập.
- Present Simple có sẵn 1/3 phần hoàn thành. Nút bắt đầu ưu tiên phần còn thiếu. Chọn riêng hàng Video nếu muốn xem ngay. Hai nút bài cũ và thử thách cuối dùng lại Quick Practice với bộ câu hỏi riêng.
- Nút giữa luôn mở Ôn tập. Xem sổ từ dùng danh sách trên trang Vocabulary Mastery. Everyday Verbs dùng phiên ôn động từ, Word Stress & Rhythm dùng trang luyện nói và Daily Dialogues dùng danh sách nhập vai.
- Chủ đề thời tiết mở đúng hội thoại thời tiết. Hội thoại cuối tuần ban đầu còn ở Explore Topics → See all → Daily Conversation · Lesson 5. Phần cộng đồng sử dụng bảng xếp hạng bạn bè và chi tiết người học có sẵn. Bản xuất không có trang riêng cho tin nhắn hay bảng tin.
- Nút xem đúng/sai trên hai mẫu phản hồi chỉ đổi trạng thái minh họa. Điểm dựa trên câu trả lời thực tế. Nút Back của trình duyệt đóng hộp thoại trước. Các thao tác lật thẻ thay thế mặt hiện tại trong lịch sử để tránh chấm lặp.
- Hai trang dùng để xem trước các thành phần vẫn truy cập trực tiếp được. Thanh điều hướng chính giữ nguyên năm mục.

## Danh sách màn hình và tệp đã sửa

Mỗi liên kết trong cột tệp trỏ tới `code.html` của thư mục tương ứng. [shared/routes.js](shared/routes.js) lưu đường dẫn của 53 trang đang hoạt động.

### Học từ thực tế

| Màn hình | Tệp đã sửa | Thao tác và đích đến |
| --- | --- | --- |
| World to Words | [`world_to_words`](world_to_words/code.html) | Chụp ảnh, tải ảnh, chọn từ và lưu vào sổ từ chung. |
| Personal Knowledge Map | [`knowledge_map`](knowledge_map/code.html) | Lọc chủ đề, xem tiến độ, ôn thẻ, luyện hội thoại hoặc sửa câu. |
| Life Simulation | [`life_simulation`](life_simulation/code.html) | Chọn một trong sáu tình huống, trả lời ba lượt, xem nhận xét và thử lại. |

### Trang chủ và tài khoản

| Màn hình | Tệp đã sửa | Thao tác và đích đến |
| --- | --- | --- |
| Trang chủ | [`trang_ch_th_n_i_b_t_variant_2`](trang_ch_th_n_i_b_t_variant_2/code.html) | Chọn một trong bốn kỹ năng, Học tiếp, Xem sổ từ, Ôn ngay, thống kê hoặc hồ sơ. |
| Hồ sơ cá nhân | [`h_s_c_nh_n_profile`](h_s_c_nh_n_profile/code.html) | Sửa tên, đổi mục tiêu từ/ngày, bật tắt nhắc học và tiếng, mở thống kê hoặc huy hiệu. |

### Học tập và bản đồ

| Màn hình | Tệp đã sửa | Thao tác và đích đến |
| --- | --- | --- |
| Learning Hub (tạm ngừng) | [`01_learning_hub`](01_learning_hub/code.html) | Giữ lại thiết kế để dùng sau. Hiện chuyển hướng đến Learning Kingdom. |
| Learning Kingdom | [`01_learning_kingdom_hub`](01_learning_kingdom_hub/code.html) | Chọn nút trên đường đi để đổi thẻ xem trước. Bắt đầu, xem lại, xem điều kiện mở khóa hoặc nhận xu từ rương. |
| Present Simple | [`02_lesson_overview_present_simple`](02_lesson_overview_present_simple/code.html) | Chọn Video, Theory, Practice hoặc tiếp tục phần còn thiếu. |
| Video Lesson | [`03_video_lesson`](03_video_lesson/code.html) | Phát, dừng, tua, bật tiếng, tốc độ, CC, toàn màn hình, ghi chú và mốc bản chép lời. Tiếp theo là Theory. |
| Theory & Examples | [`04_theory_examples`](04_theory_examples/code.html) | Xem ví dụ và chuyển tới Practice. |
| Quick Practice | [`05_quick_practice`](05_quick_practice/code.html) | Chọn đáp án, kiểm tra, xem giải thích, tiếp tục. Hết tim có thể thử lại. Dùng lại cho các chặng trên bản đồ. |
| Lesson Complete | [`06_lesson_complete`](06_lesson_complete/code.html) | Hiện độ chính xác, XP và thời gian. Ôn lại câu sai hoặc trở về bản đồ. |
| Bài học hằng ngày | [`b_i_h_c_lesson`](b_i_h_c_lesson/code.html) | Chọn đáp án, nghe câu, xem mẹo, lưu báo lỗi, kiểm tra và tiếp tục. |
| Hoàn thành bài học hằng ngày | [`ho_n_th_nh_b_i_h_c_lesson_complete`](ho_n_th_nh_b_i_h_c_lesson_complete/code.html) | Xem số câu và phần thưởng, làm lại từ câu đầu hoặc tiếp tục học. |

### Từ điển và ôn tập

| Màn hình | Tệp đã sửa | Thao tác và đích đến |
| --- | --- | --- |
| Tra từ | [`01_tra_t_banner_minh_h_a`](01_tra_t_banner_minh_h_a/code.html) | Tìm bằng Enter, nút tìm kiếm hoặc giọng nói. Xem lịch sử, phát âm, từ liên quan, thêm từ. Có thể nhập nghĩa riêng khi thiếu từ. |
| Thêm từ vựng | [`02_th_m_t_v_ng_bottom_sheet`](02_th_m_t_v_ng_bottom_sheet/code.html) | Chọn bộ sưu tập, ghi chú và lưu. Đóng hoặc Escape để hủy và về từ đang tra. |
| Ôn tập | [`01_review_hub_n_t_p`](01_review_hub_n_t_p/code.html) | Bắt đầu hoặc tiếp tục phiên, chọn từ đến hạn, từ hay sai hoặc theo chủ đề. |
| Thiết lập ôn tập | [`02_review_setup_thi_t_l_p`](02_review_setup_thi_t_l_p/code.html) | Chọn chế độ và 10, 20 hoặc tất cả từ có sẵn. Ước tính thời gian và XP theo số từ. |
| Mặt trước thẻ | [`03_flashcard_front`](03_flashcard_front/code.html) | Nghe phát âm, chạm vào thẻ hoặc nút lật để xem nghĩa. Đóng để về Ôn tập. |
| Mặt sau thẻ | [`04_flashcard_answer_srs`](04_flashcard_answer_srs/code.html) | Lật lại hoặc chấm Quên, Khó, Nhớ, Dễ. Hẹn ôn sau 50 giây, 1 ngày, 4 ngày, 7 ngày tương ứng. |
| Ôn lại từ khó | [`05_mistake_review_n_l_i_t_kh`](05_mistake_review_n_l_i_t_kh/code.html) | Chọn từ phù hợp và kiểm tra. Có thể vào từ chế độ Từ hay sai hoặc sau khi chấm Quên. |
| Kiểm tra đáp án từ khó | [`05b_ki_m_tra_p_n_check_answer`](05b_ki_m_tra_p_n_check_answer/code.html) | Nghe, đọc ví dụ, quay lại câu hỏi hoặc tiếp tục sang câu kế tiếp và tổng kết. |
| Hoàn thành ôn tập | [`06_review_complete`](06_review_complete/code.html) | Xem kết quả, XP, lịch hẹn tiếp theo. Về trang ôn tập hoặc thiết lập lượt mới. |

### Luyện nghe

| Màn hình | Tệp đã sửa | Thao tác và đích đến |
| --- | --- | --- |
| Trang luyện nghe | [`01_listening_home`](01_listening_home/code.html) | Chọn Daily Life, Travel, Work, Education, xem lịch sử, dấu trang hoặc tiếp tục phiên đang làm. |
| Tổng quan bài nghe | [`02_lesson_overview`](02_lesson_overview/code.html) | Đánh dấu bài, bắt đầu hoặc tiếp tục từ câu đang làm. |
| Trắc nghiệm nghe | [`03_multiple_choice_listening`](03_multiple_choice_listening/code.html) | Câu 1 và 5 dùng cùng mẫu. Nghe, tua, phát lại, đổi tốc độ và chọn đáp án. |
| Điền vào chỗ trống | [`05_fill_in_the_blank`](05_fill_in_the_blank/code.html) | Câu 2. Nghe, mở gợi ý, nhập từ và kiểm tra. |
| Chép chính tả | [`06_dictation`](06_dictation/code.html) | Câu 3. Phát chậm, xem gợi ý, xóa hoặc nhập câu và kiểm tra. |
| Sắp xếp câu | [`07_sentence_ordering`](07_sentence_ordering/code.html) | Câu 4. Chạm để ghép hay trả từ, làm lại và kiểm tra. |
| Phản hồi bài nghe | [`04_answer_feedback`](04_answer_feedback/code.html) | Sau mỗi câu có thể nghe lại, xem đáp án, bản chép lời và bản dịch. Tiếp tục sang câu sau hoặc kết quả. |
| Kết quả luyện nghe | [`08_lesson_results`](08_lesson_results/code.html) | Xem số câu đúng, thời gian, XP. Luyện lại câu sai hoặc về Luyện nghe. |

### Luyện nói

| Màn hình | Tệp đã sửa | Thao tác và đích đến |
| --- | --- | --- |
| Trang luyện nói | [`speaking_home`](speaking_home/code.html) | Phát câu mẫu, mở hội thoại thời tiết, chi tiết bài hoặc danh sách chủ đề. |
| Chủ đề hội thoại | [`speaking_topics`](speaking_topics/code.html) | Chuyển nhập vai hoặc tự do, yêu thích, mở tất cả chủ đề, lịch sử và dấu trang. |
| Chi tiết hội thoại | [`conversation_detail`](conversation_detail/code.html) | Nghe ba câu và các từ mẫu theo chủ đề, đánh dấu hoặc bắt đầu. |
| Daily Conversation | [`lexico_ai_daily_conversation`](lexico_ai_daily_conversation/code.html) | Chọn gợi ý, nhập từ menu hoặc dùng micro. Nghe lại, kết thúc sớm hoặc sau ba lượt, thử lại hoặc đổi chủ đề. |

### Luyện viết

| Màn hình | Tệp đã sửa | Thao tác và đích đến |
| --- | --- | --- |
| Trang luyện viết | [`01_writing_dashboard`](01_writing_dashboard/code.html) | Bài hôm nay, bốn chế độ, chọn chủ đề hoặc xem bài gần đây. |
| Chọn chủ đề | [`02_select_a_writing_topic`](02_select_a_writing_topic/code.html) | Lọc trình độ, chọn một trong sáu chủ đề rồi tiếp tục. |
| Đề bài | [`03_writing_prompt`](03_writing_prompt/code.html) | Xem yêu cầu, mục tiêu, từ gợi ý, mở mẹo và bắt đầu viết. |
| Trình soạn thảo | [`04_writing_editor`](04_writing_editor/code.html) | Xem lại đề, đếm từ, lưu nháp theo bài, mở trợ lý hoặc nộp. |
| Trợ lý viết | [`05_ai_writing_assistant`](05_ai_writing_assistant/code.html) | Chọn ý tưởng, từ vựng hoặc cấu trúc. Chèn gợi ý vào bản nháp hoặc đóng. |
| Kết quả viết | [`06_writing_result`](06_writing_result/code.html) | Xem điểm từng tiêu chí, xem nhận xét hoặc làm lại. |
| Phản hồi chi tiết | [`07_detailed_feedback`](07_detailed_feedback/code.html) | Chuyển giữa sửa lỗi, bản gợi ý và từ vựng. Lưu từ, viết lại hoặc hoàn thành. |
| Hoàn thành bài viết | [`08_lesson_completed_bento_grid`](08_lesson_completed_bento_grid/code.html) | Xem mục tiêu và kết quả, về Trang chủ hoặc Luyện viết. |

### Thống kê và cộng đồng

| Màn hình | Tệp đã sửa | Thao tác và đích đến |
| --- | --- | --- |
| Thống kê | [`01_my_progress_statistics_overview`](01_my_progress_statistics_overview/code.html) | Đổi tháng, xem hoạt động từng ngày và mở bốn mục chi tiết. |
| Learning Activity | [`02_learning_activity`](02_learning_activity/code.html) | Đổi tuần, xem thời gian từng cột và đặt mục tiêu số phút/ngày. |
| Vocabulary Mastery | [`03_vocabulary_mastery`](03_vocabulary_mastery/code.html) | Chọn nhóm từ, điểm trên biểu đồ, nghe phát âm, tra từ, xem sổ từ và ôn nhóm từ yếu. |
| Skill Performance | [`04_skill_performance`](04_skill_performance/code.html) | Mở hoặc thu gọn chi tiết từng kỹ năng, chuyển tới luyện viết. |
| Huy hiệu | [`05_achievements`](05_achievements/code.html) | Lọc tất cả, đã đạt, đang khóa. Mở thẻ để xem điều kiện, thời điểm và XP. |
| Bảng xếp hạng tuần | [`01_weekly_leaderboard`](01_weekly_leaderboard/code.html) | Xem thứ hạng theo XP, thông tin người học, bạn bè, lộ trình hoặc kết quả tuần. |
| Bạn bè | [`02_friends_leaderboard`](02_friends_leaderboard/code.html) | Xem thứ hạng nhóm, chạm vào tên để xem chi tiết hoặc về giải đấu. |
| Lộ trình giải đấu | [`03_league_roadmap`](03_league_roadmap/code.html) | Xem các hạng và điều kiện. Royal Guard mở kết quả thăng hạng. |
| Kết quả tuần | [`04_weekly_results_promotion`](04_weekly_results_promotion/code.html) | Nhận 250 xu một lần và quay lại bảng xếp hạng. |

### Trang xem trước thành phần

| Màn hình | Tệp đã sửa | Thao tác và đích đến |
| --- | --- | --- |
| Header | [`header_components_review`](header_components_review/code.html) | Thử mở hồ sơ, quay về, tùy chọn tra từ hoặc ôn tập và đóng. |
| Bottom Navigation | [`bottom_navigation_component_review`](bottom_navigation_component_review/code.html) | Thử cả năm đích của thanh điều hướng. |

## Tệp bổ sung

| Đường dẫn | Công dụng |
| --- | --- |
| [index.html](index.html) | Điểm vào và liên kết dự phòng đến Trang chủ. |
| [shared/routes.js](shared/routes.js), [shared/core.js](shared/core.js) | Đường dẫn, lịch sử, hộp thoại, dữ liệu, ngày học, điểm thưởng và phát âm. |
| [shared/journey.js](shared/journey.js), [shared/scenarios.js](shared/scenarios.js) | Quan hệ từ, kịch bản, quy tắc nhận xét và dữ liệu luyện tập. |
| [shared/journey-ui.js](shared/journey-ui.js), [shared/journey.css](shared/journey.css) | Thành phần và giao diện dùng chung của ba màn hình học từ thực tế. |
| [shared/world.js](shared/world.js), [shared/map.js](shared/map.js), [shared/simulation.js](shared/simulation.js) | Tương tác riêng của từng màn hình. |
| [shared/rewards.js](shared/rewards.js), [shared/rewards.css](shared/rewards.css) | Chuỗi học, hoạt ảnh hoàn thành, phản hồi nhận thưởng và chế độ giảm chuyển động. |
| [shared/prototype.css](shared/prototype.css) | Giới hạn chiều rộng màn hình nhỏ, vùng an toàn, trạng thái tương tác, lật thẻ và hộp thoại. |
| [shared/learn.js](shared/learn.js) | Bản đồ, video, bài ngữ pháp, bài hằng ngày, tim và rương. |
| [shared/vocabulary.js](shared/vocabulary.js), [shared/words.js](shared/words.js) | Từ điển, sổ từ, phiên ôn, lịch lặp lại và câu sai. |
| [shared/listening-data.js](shared/listening-data.js), [shared/listen.js](shared/listen.js) | Dữ liệu và trình tự bài nghe, phát âm thanh, chấm và luyện lại. |
| [shared/speak.js](shared/speak.js), [shared/write.js](shared/write.js) | Hội thoại, bài viết, gợi ý, nháp, lịch sử và phản hồi. |
| [shared/progress.js](shared/progress.js) | Trang chủ, hồ sơ, thống kê, huy hiệu, giải đấu và bạn bè. |
| [shared/audio.js](shared/audio.js), [shared/audio/](shared/audio/) | Bảng câu đọc, 140 tệp WAV và bài minh họa Present Simple dạng MP4. |
| [shared/images/](shared/images/) | 21 ảnh cục bộ cho các liên kết Google cũ yêu cầu đăng nhập. Lấy từ bản xuất Lexico cùng dự án theo vị trí và nội dung ảnh. |
| [shared/vendor/](shared/vendor/) | Bản cục bộ của Tailwind và phông chữ theo liên kết trong HTML, gồm Nunito Sans và Material Symbols Outlined. |
| [tests/prototype.cjs](tests/prototype.cjs) | Kiểm thử tự động trên Chrome. |
| README.md | Hướng dẫn này. |

Bản sao lưu trước khi sửa là `../Lexico-before-prototype.zip` ở thư mục ngoài. Bản sao lưu chứa 60 tệp. Tất cả 8 tệp PNG gốc, 42 ảnh nhúng trong HTML và [tài liệu thiết kế](lexico_design_system.md) vẫn giữ nguyên nội dung. Giữ các kiểu chữ, màu chủ đạo `#FF8200`, gấu, biểu tượng, hiệu ứng nền và bố cục do Stitch xuất. Chỉ thay dữ liệu hiển thị theo thao tác và trạng thái học. Các trang minh họa có độ rộng thiết kế khác nhau. Nên kiểm tra trên điện thoại thật nếu cần đối chiếu từng điểm ảnh.

## Kiểm thử tự động

Bộ kiểm thử cần Google Chrome và Node.js 20 trở lên. Chạy các lệnh sau trong thư mục chứa `package.json`. Lệnh đầu cài các công cụ kiểm thử theo `package-lock.json`. Chỉ cần chạy lại khi cài mới hoặc khi tệp khóa thay đổi.

```powershell
npm.cmd ci
npm.cmd test
npm.cmd run test:a11y
```

Mỗi nhóm chạy trong ngữ cảnh Chrome riêng, không dùng dữ liệu học cá nhân. Bộ kiểm thử tự mở và đóng máy chủ tệp tĩnh trên một cổng trống tại `127.0.0.1`. Không cần chạy Python trước. Để chạy riêng một nhóm, dùng `node --test --test-reporter=spec --test-name-pattern=flashcards tests/prototype.cjs`.

Để xem thủ công, có thể chạy `npm.cmd run dev` thay cho lệnh Python ở trên rồi mở [http://127.0.0.1:8765/](http://127.0.0.1:8765/). Để kiểm thử trên máy chủ đã mở, đặt biến môi trường `LEXICO_URL` trỏ tới thư mục gốc ứng dụng, có dấu `/` ở cuối. Xóa biến này để quay lại chế độ tự chọn cổng.

Bộ kiểm thử chính gồm 13 nhóm hồi quy và 6 nhóm mới về mô hình học, nhận diện, lưu dữ liệu sau khi khởi động lại, luồng học liên tục, phương án thay thế và gói mẫu. Phần kiểm kê rà các đích liên kết, nút đang bật có xử lý nhấn, ảnh, thứ tự điều hướng và tràn chiều ngang ở 360, 390, 393 px. Lệnh `test:a11y` kiểm tra thêm 9 trạng thái ở cả ba độ rộng và lưu ảnh cùng báo cáo vào `test-results/journey/`.

## Dữ liệu và giới hạn

- Trình duyệt lưu dữ liệu tại `lexico.prototype.v1` và `lexico_learn_present_simple_v1` trong localStorage. Mỗi trình duyệt có dữ liệu riêng. Tên, ghi chú, bản nháp, báo lỗi và tùy chọn nhắc học chỉ lưu trên máy. Không có gửi báo lỗi hoặc thông báo nền từ máy chủ.
- Điểm, thứ hạng, huy hiệu, chuỗi ngày và thanh tiến độ dùng số liệu mẫu ban đầu cùng kết quả học cục bộ. Tổng XP cá nhân và XP của khu Học tập có giá trị khởi tạo khác nhau theo bản xuất. Các mốc lịch, số liệu quá khứ, người học khác và kết quả mùa giải là dữ liệu minh họa. Chưa có tài khoản trực tuyến hay đồng bộ bạn bè.
- Có 77 mục từ (32 mục gốc và 45 mục bổ sung) và hỗ trợ nhập thêm nghĩa cá nhân. Số lượng từ lịch sử trong thiết kế là dữ liệu minh họa. Các bộ ôn chỉ dùng mục từ thực sự có dữ liệu. Phần nói dùng kịch bản. Phần viết chấm theo quy tắc đơn giản. Kết quả chỉ phục vụ trải nghiệm thử.
- Video 5 phút dùng hình giảng viên sẵn có, giọng đọc tổng hợp và phụ đề theo mốc thời gian. Bản xuất không kèm video quay giảng viên. Nhận diện giọng nói tùy thuộc quyền micro và dịch vụ của trình duyệt, có thể cần mạng. Có thể luyện nói bằng câu gợi ý hoặc gõ chữ.

