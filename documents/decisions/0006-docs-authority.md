# ADR-0006: Thứ bậc nguồn sự thật của tài liệu

- **Trạng thái:** Accepted
- **Ngày:** 2026-12-08
- **Bối cảnh:** 12 file tài liệu mô tả nhiều hệ thống chưa xây (Redis, Socket.IO, teacher dashboard, Stripe); một số mâu thuẫn code (port, schema, endpoint). Đọc doc dễ hiểu sai trạng thái.
- **Quyết định:**
  1. Code + test là chân lý cuối cùng.
  2. `schema.prisma` cho dữ liệu; `swagger.json` cho API; `frontend/src/generated` cho type FE.
  3. `progress.md` / `ISSUES.md` cho trạng thái và nợ.
  4. Doc `4–9` là mô tả as-built, phải kèm ngày đối chiếu.
  5. `0–3` và `VISION.md` là product spec; tính năng chưa xây phải ghi rõ.
  6. Doc deprecated phải có banner và link tới nguồn thay thế.
- **Hệ quả:**
  - Không viết lại danh sách endpoint/schema trong doc; chỉ bản đồ + link.
  - Thay đổi hành vi → cập nhật `progress.md` cùng commit.
  - `documents/README.md` là điểm vào duy nhất; `doctor.sh` kiểm tra file state, `checks.sh` kiểm tra link nội bộ.
  - Khi code và doc lệch, sửa code hoặc doc trong cùng việc — không để drift.
