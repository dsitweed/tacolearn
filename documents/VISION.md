# Tầm nhìn sản phẩm TacoLearn

> **Phiên bản:** 0.1
> **Cập nhật:** 2026-12-08
> **Trạng thái:** PRODUCT DIRECTION cho v0.1 và định hướng sau v0.1.
> **Phạm vi:** một sản phẩm luyện thi JLPT cá nhân, chạy được với dữ liệu thật.
> **Nguồn sự thật:** `harness/feature_list.json` cho task/acceptance; file này chỉ
> chốt hướng sản phẩm.

## 1. Một câu

TacoLearn v0.1 là **một chỗ để luyện JLPT**: chọn một đề hoặc một bài trong
sách, làm bài, xem đáp án; ôn lại từ vựng và ngữ pháp bằng danh sách và
flashcard.

Không có gì khác. Mọi tính năng không trực tiếp phục vụ vòng lặp
**chọn nội dung → làm bài → xem kết quả → ôn lại** đều nằm ngoài v0.1.

## 2. Một module: Luyện tập

v0.1 chỉ có module **Luyện tập**, với ba loại nội dung và năm màn hình.

### 2.1. Làm đề

- Chọn đề theo kỳ thi và kỹ năng: từ vựng, ngữ pháp, đọc hiểu, nghe hiểu.
- Làm từng câu, đánh dấu câu đã trả lời, nộp bài.
- Xem điểm, đáp án đúng, giải thích và transcript (với đề nghe).
- Không có thi thử có giám sát, không có xếp hạng, không có phân tích AI.

### 2.2. Làm đề theo sách

- Chọn sách → chọn bài/lesson → làm toàn bộ câu của bài.
- Cùng một giao diện làm bài với đề thi.
- Sách thuộc các nhóm: từ vựng, kanji, ngữ pháp, đọc hiểu, luyện tập tổng hợp.
- Đáp án và giải thích lấy từ chính nội dung của sách.

### 2.3. Danh sách từ vựng

- Duyệt từ vựng theo sách hoặc theo bài.
- Hiển thị từ, cách đọc, nghĩa tiếng Việt, ví dụ nếu có.
- Tìm kiếm trong phạm vi một sách/bài; không cần từ điển tổng quát.

### 2.4. Danh sách ngữ pháp

- Duyệt mẫu ngữ pháp theo sách.
- Hiển thị mẫu, nghĩa, cách dùng, ví dụ.
- Không có bài giảng video, không có lộ trình tự động.

### 2.5. Flashcard

- Lật thẻ cho từ vựng, kanji và mẫu ngữ pháp.
- Người học đánh dấu **đã nhớ / chưa nhớ** để lọc lại trong phiên.
- Không có thuật toán SRS nâng cao, không có dự báo quên, không có dashboard
  mastery trong v0.1.

## 3. Tài khoản và dữ liệu

- Chỉ tài khoản thật do người dùng tạo; **không seed tài khoản demo**.
- Đăng nhập cần thiết để lưu tiến độ làm bài và trạng thái flashcard.
- Không có quản trị người dùng, phân quyền trường/lớp, giáo viên hay học sinh.
- Nội dung học là dữ liệu thật đã nhập từ nguồn ngoài; không sinh nội dung giả.

### Dữ liệu v0.1

| Nhóm | Khối lượng |
|---|---|
| Đề N1 | 330 đề / 3.402 câu (từ vựng, ngữ pháp, đọc hiểu, nghe hiểu) |
| Đề N2/N3 | 57 đề / 4.170 câu |
| Sách từ vựng + kanji | 5 sách / 169 bài / 14.465 từ |
| Sách moji-goi | 7 sách / 115 bài / 6.159 câu + 1.977 thẻ từ |
| Sách ngữ pháp | 2 sách / 97 mẫu + 20 bài / 500 câu |
| Sách đọc hiểu | 1 sách / 29 bài / 325 câu |

Giới hạn đã biết: đề nghe N1 chỉ có transcript, không có file âm thanh; nội
dung hiện có N1, N2, N3, không có N4/N5.

## 4. Cắt khỏi v0.1, làm sau v0.1

v0.1 chỉ giữ vòng lặp **chọn nội dung → làm bài → xem kết quả → ôn lại**.
Các phần dưới đây **không làm trong v0.1**, nhưng vẫn nằm trong định hướng
sản phẩm và được mở lại theo phiên bản ở mục 8. Đây là **hoãn**, không phải
loại bỏ vĩnh viễn.

| Nhóm | Cụ thể | Trong v0.1 | Làm sau 0.1 |
|---|---|---|---|
| AI | Gợi ý lộ trình, giải thích lỗi, chat, sinh câu hỏi, chấm tự luận | Không có | 0.7 |
| Khoá học / lớp | Khoá học, bài giảng video, lớp học, giáo viên, trường, điểm danh, báo cáo | Không có | 0.4 |
| Quản trị | Quản trị hệ thống, phân quyền người dùng | Không có | 0.4 |
| Cộng đồng | Marketplace, mạng xã hội, chat học viên, livestream | Không có | 0.6 |
| Thông báo | Thông báo realtime, email hàng loạt, socket | Không có | 0.5 |
| Thanh toán | Thanh toán, subscription, coupon, invoice | Không có | 0.6 |
| Media | Upload file, quản lý media, CDN | Không có | 0.5 |
| Ôn tập / phân tích | Dashboard mastery, daily plan, SRS nâng cao, analytics | Không có | 0.2 |
| Ngôn ngữ | Đa ngôn ngữ nội dung | Chỉ tiếng Việt cho UI/nghĩa; tiếng Nhật là dữ liệu | 0.3 |

Trong v0.1, schema/API/UI cũ của các phần này bị **đóng băng**: không sửa,
không thêm endpoint, không thêm màn hình. Sau 0.1, chỉ mở lại khi có task
trong `harness/feature_list.json`, acceptance rõ ràng và ADR nếu đổi kiến
trúc; ưu tiên tái dùng schema/service hiện có, không xoá hàng loạt.

## 5. Điều kiện hoàn thành v0.1

Người dùng thật có thể, trên một máy local:

1. Đăng ký/đăng nhập bằng tài khoản của mình.
2. Chọn một đề N1/N2/N3, làm hết bài, nộp và thấy điểm + đáp án.
3. Chọn một sách, làm một bài và thấy kết quả.
4. Mở danh sách từ vựng hoặc ngữ pháp của một sách và đọc nội dung.
5. Mở flashcard, lật thẻ và đánh dấu đã nhớ/chưa nhớ.
6. Không thấy bất kỳ dữ liệu demo nào trong DB.

Không có tiêu chí nào về AI, lớp học, doanh thu hay dashboard trong v0.1.

## 6. Quy tắc quyết định

1. Tính năng này có nằm trong năm màn hình ở mục 2? Không → không làm trong
   v0.1; nếu thuộc mục 4 thì ghi vào phiên bản tương ứng ở mục 8.
2. Có dùng lại được nội dung/dữ liệu đã nhập? Không → cân nhắc lại.
3. Có cần thêm bảng, service, hạ tầng mới? Mặc định không; ưu tiên schema hiện có.
4. Có làm chậm vòng lặp chọn → làm → xem → ôn? Có → cắt.
5. Thay đổi kiến trúc thật sự → ADR; còn lại cập nhật task + acceptance.

## 7. Hạ tầng

- Giữ: Next.js + NestJS + PostgreSQL + Prisma.
- Không thêm Redis, Socket.IO, BullMQ, Stripe, CDN/WAF cho v0.1.
- Một instance local là đủ; không tối ưu cho multi-tenant.

## 8. Sau v0.1

v0.1 là mốc chốt, không phải bản nháp. Chỉ mở phiên bản tiếp theo khi mục 5
đã đạt đủ trên dữ liệu thật và `harness/feature_list.json` không còn task
`DOING`/`BLOCKED`.

Các phiên bản sau chưa được cam kết; thứ tự dưới đây là hướng ưu tiên, không
phải backlog:

| Phiên bản | Phạm vi dự kiến | Điều kiện mở |
|---|---|---|
| 0.2 | Ôn tập / phân tích: SRS cơ bản → nâng cao, dashboard mastery, daily plan, analytics, lịch sử làm bài, lọc câu sai | v0.1 ổn định, có dữ liệu sử dụng thật |
| 0.3 | Nội dung: N4/N5, audio đề nghe, đa ngôn ngữ nội dung | Nguồn nội dung có bản quyền rõ ràng |
| 0.4 | Khoá học / lớp: khoá học, bài giảng video, lớp, giáo viên, trường, điểm danh, báo cáo; quản trị hệ thống, phân quyền | Có nhu cầu từ người dùng thật |
| 0.5 | Hạ tầng thông báo / media: realtime, email hàng loạt, socket; upload file, quản lý media, CDN | 0.2–0.4 ổn định, có ADR hạ tầng |
| 0.6 | Thương mại / cộng đồng: thanh toán, subscription, coupon, invoice; marketplace, mạng xã hội, chat học viên, livestream | Có pháp lý/thanh toán và kiểm duyệt nội dung |
| 0.7 | AI: gợi ý lộ trình, giải thích lỗi, chat, sinh câu hỏi, chấm tự luận | Có ADR + bằng chứng chi phí/vận hành |

Nguyên tắc giữ nguyên qua các phiên bản:

1. Nội dung thật, không seed dữ liệu demo.
2. Không thêm hạ tầng mới nếu schema/service hiện có làm được.
3. Mỗi tính năng mới phải có acceptance và evidence trong `feature_list.json`.
4. Thay đổi kiến trúc thật sự phải có ADR trước khi code.
