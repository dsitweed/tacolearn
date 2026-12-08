# Glossary — TacoLearn

Thuật ngữ dùng trong tài liệu, code và hội thoại. Ưu tiên nghĩa đang dùng trong repo.

## JLPT và nội dung học

| Thuật ngữ | Nghĩa |
|---|---|
| **JLPT** | Japanese Language Proficiency Test; 5 cấp N1 (khó nhất) → N5 |
| **Section** | Nhóm kỹ năng của đề: `Vocabulary` (moji/goi), `Grammar` (bunpou), `Reading` (dokkai), `Listening` (choukai), `Kanji` |
| **Skill** | Kỹ năng con dùng cho mastery, ví dụ `Reading.Inference`; lưu dạng chuỗi trên `Question.skill` / `SkillMastery.skill` |
| **Question** | Một câu hỏi JLPT, có level, section, difficulty, đáp án, giải thích |
| **Exam / Mock test** | Bộ đề mô phỏng kỳ thi; gồm nhiều section |
| **Lesson** | Nội dung học có video embed, từ vựng, ngữ pháp, quiz |
| **Readiness** | Ước lượng mức sẵn sàng thi; chưa có engine trong code |

## Học tập thích ứng

| Thuật ngữ | Nghĩa |
|---|---|
| **Attempt** | Một lần trả lời câu hỏi (`QuestionAttempt`): đúng/sai, thời gian, đáp án chọn |
| **Mastery** | Tỉ lệ đúng theo skill (`SkillMastery.masteryPercentage`); nguồn để phát hiện điểm yếu |
| **Weak area** | Skill có mastery thấp; UI hiện chia mốc <50%, 50–65%, 65–80% |
| **Practice session** | Phiên luyện tập có thời điểm bắt đầu/kết thúc, danh sách attempt (`PracticeSession`) |
| **Daily learning plan** | Kế hoạch học trong ngày, lưu activities dạng JSON (`DailyLearningPlan`) |
| **SRS** | Spaced Repetition System — ôn lại theo khoảng cách tăng dần (Ebbinghaus) |
| **SRS item** | Một thẻ cần ôn (`SrsItem`): stage, interval, ease factor, next review |
| **Catch-up** | Luồng học bù khi vắng lớp; hiện là UI demo, chưa có engine |
| **Streak** | Chuỗi ngày học liên tiếp; hiện là số liệu UI, chưa lưu DB |

## Hệ thống

| Thuật ngữ | Nghĩa |
|---|---|
| **Access token** | JWT sống 15 phút, gửi trong cookie `accessToken` (HttpOnly) |
| **Refresh token** | JWT sống 7 ngày, cookie `refreshToken`; server lưu hash trong bảng `sessions` |
| **Session** | Bản ghi server-side cho refresh token; logout xoá session |
| **`@Public()`** | Decorator đánh dấu route bỏ qua `JwtAuthGuard` toàn cục |
| **`@Roles()` + `RolesGuard`** | Phân quyền theo `UserRole` (STUDENT/TEACHER/ADMIN) |
| **R2** | Cloudflare R2 (S3-compatible); backend ký presigned URL, client upload trực tiếp |
| **DTO** | Data Transfer Object; backend dùng class-validator, FE sinh từ swagger |
| **Orval** | Công cụ sinh client + type FE từ `backend/swagger.json` |
| **Seed** | Dữ liệu mẫu idempotent trong `backend/prisma/seeds/`; mật khẩu chung `password` |
| **Harness** | Bộ script + tài liệu quy trình trong `tools/harness/` và `harness/` |
| **Gate** | Tập kiểm tra bắt buộc trước khi coi việc là xong: `checks.sh`, test, typecheck |
