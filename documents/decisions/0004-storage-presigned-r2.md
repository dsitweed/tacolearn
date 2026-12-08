# ADR-0004: Upload trực tiếp R2 bằng presigned URL

- **Trạng thái:** Accepted
- **Ngày:** 2026-12-08
- **Bối cảnh:** Cần upload ảnh/file học tập mà không đẩy bytes qua NestJS; storage là Cloudflare R2 (S3-compatible).
- **Quyết định:**
  - Backend ký presigned URL (`uploads.controller.ts`, `r2-storage.service.ts`); client PUT trực tiếp lên R2.
  - Tách bucket private/public; file public trả URL theo `CLOUDFLARE_R2_PUBLIC_DOMAIN`.
  - Endpoint hỗ trợ presigned PUT, presigned GET, xoá object và xoá theo prefix.
- **Hệ quả:**
  - Backend không thấy nội dung file → không quét virus/validate content; chỉ giới hạn key/prefix và content-type ở mức ký.
  - Cần đủ 6 biến `CLOUDFLARE_R2_*` cho mọi tiến trình backend (env validator bắt buộc) — harness dùng giá trị giả khi test.
  - Đổi bucket/domain chỉ cần env, không đổi code.
