# Architecture Decision Records

Ghi lại các quyết định đã chốt để không tranh luận lại, và để agent/người mới hiểu vì sao code trông như hiện tại.

## Khi nào tạo ADR

- Chọn/bỏ công nghệ (DB, storage, auth, queue...).
- Thay đổi cấu trúc repo hoặc hợp đồng giữa FE/BE.
- Một quyết định mà 6 tháng sau vẫn cần giải thích "vì sao".

Không cần ADR cho refactor nhỏ, đổi tên, hay sửa bug.

## Mẫu

`NNNN-tieu-de-ngan.md`:

```md
# ADR-NNNN: Tiêu đề

- **Trạng thái:** Proposed | Accepted | Superseded by ADR-XXXX
- **Ngày:** YYYY-MM-DD
- **Bối cảnh:** ...
- **Quyết định:** ...
- **Hệ quả:** ...
```

## Danh sách

| ADR | Quyết định | Trạng thái |
|---|---|---|
| [0001](0001-hai-app-doc-lap.md) | Hai app độc lập, không workspace chung | Accepted |
| [0002](0002-prisma-7-va-generated-client.md) | Prisma 7 + generated client/DTO trong repo | Accepted |
| [0003](0003-auth-cookie-session.md) | JWT trong cookie + session DB + global guard | Accepted |
| [0004](0004-storage-presigned-r2.md) | Upload trực tiếp R2 bằng presigned URL | Accepted |
| [0005](0005-harness-postgres-tam.md) | Harness chỉ dùng Postgres tạm, không remote | Accepted |
| [0006](0006-docs-authority.md) | Thứ bậc nguồn sự thật của tài liệu | Accepted |
