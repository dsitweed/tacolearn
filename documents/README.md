# Tài liệu TacoLearn — index và nguồn sự thật

> **Trạng thái:** as-built, đối chiếu code ngày **2026-12-08**.
> Tài liệu trong thư mục này chia làm hai loại: **as-built** (mô tả code đang chạy) và **product spec** (mô tả sản phẩm mong muốn, chưa chắc đã xây).
> Không đọc file nào trong đây như "code truth" khi có xung đột — xem bảng nguồn sự thật bên dưới.

## 1. Nguồn sự thật (authority order)

Khi hai nguồn mâu thuẫn, nguồn ở trên thắng:

| # | Nguồn | Phạm vi | Ghi chú |
|---|---|---|---|
| 1 | `backend/src/**`, `frontend/src/**` | Hành vi thực tế | Code + test là chân lý cuối cùng |
| 2 | `backend/prisma/schema.prisma` | Mô hình dữ liệu | 24 model; doc 5 chỉ là bản đồ, không lặp schema |
| 3 | `backend/swagger.json` | API | Sinh tự động từ NestJS decorators khi backend boot |
| 4 | `frontend/src/generated/**` | Kiểu dữ liệu FE | Sinh bởi Orval từ `swagger.json`; không sửa tay |
| 5 | `documents/progress.md`, `documents/ISSUES.md` | Trạng thái hiện tại, nợ kỹ thuật | Cập nhật khi thay đổi hành vi |
| 6 | Các doc `4,5,6,7,8,9` | Mô tả as-built | Đã đối chiếu code 2026-12-08 |
| 7 | `0`, `1`, `2`, `3`, `VISION.md` | Phạm vi sản phẩm, kế hoạch | Product spec, **không** phải trạng thái code |

## 2. Bản đồ tài liệu

| File | Loại | Trạng thái | Dùng khi |
|---|---|---|---|
| `0.App_description.md` | Product overview | Cập nhật theo code hiện tại | Hiểu sản phẩm, tech stack thật, phase nào đang ở đâu |
| `VISION.md` | Product direction | Long-term, không phải backlog | Quyết định feature nào thuộc tầm nhìn |
| `1.businessRequirementDocumentVi.md` | Product scope | Spec gốc | Yêu cầu nghiệp vụ, KPI |
| `1.businessRequirementDocumentEn.md` | Product scope | Bản dịch rút gọn của bản Vi | Đọc bằng tiếng Anh |
| `2.useCaseDiagramEn.md`, `2.useCaseDiagramVi.md` | Product spec | Có use case chưa xây (teacher/admin/SRS API) | Thiết kế luồng người dùng |
| `3.screenTransactionDiagram.md` | Product spec + route as-built | Danh sách route thực tế ở cuối | Thiết kế màn hình |
| `4.systemArchitectureDocument.md` | **As-built** | Đối chiếu 2026-12-08 | Kiến trúc runtime thật, phần deferred |
| `5.dataTableDesignDocument.md` | **As-built** | Map 1-1 với schema Prisma | Tìm model/ quan hệ nhanh |
| `6.api-enhancement-summary.md` | **As-built** | 30 path từ swagger | Gọi API, sinh client |
| `6a.tacolearn-api-spec-legacy.yaml` | **DEPRECATED** | Không dùng | Chỉ để tra cứu lịch sử; thay bằng `swagger.json` |
| `7.securityDesignDocument.md` | **As-built** + gaps | Đối chiếu 2026-12-08 | Kiểm tra auth, phân quyền, checklist trước prod |
| `8.typeDesignDocument.md` | **As-built** | Prisma + OpenAPI | Sinh/ dùng type FE-BE |
| `8a.shared-types-guide-legacy.md` | **DEPRECATED** | Package `shared` không tồn tại | Chỉ tra cứu lịch sử |
| `9.deployment-guide.md` | **As-built** local + prod notes | Đối chiếu 2026-12-08 | Chạy local, test, deploy |
| `progress.md` | State | Cập nhật mỗi thay đổi hành vi | Biết cái gì chạy được, test nào xanh |
| `ISSUES.md` | State | Nợ đang mở, có bằng chứng | Chọn việc tiếp theo |
| `GLOSSARY.md` | Reference | Ổn định | Thuật ngữ JLPT + hệ thống |
| `decisions/` | ADR | Ghi quyết định đã chốt | Tránh tranh luận lại |
| `../harness/` | Process | As-built quy trình | Cách làm việc với agent, gate, feature list |

## 3. Đọc theo vai

### Người mới vào repo
1. `0.App_description.md`
2. `progress.md`
3. `4.systemArchitectureDocument.md`
4. `9.deployment-guide.md` — chạy được local trước khi sửa
5. `../harness/HANDOFF.md`

### Làm backend
1. `4.systemArchitectureDocument.md`
2. `5.dataTableDesignDocument.md` + `backend/prisma/schema.prisma`
3. `6.api-enhancement-summary.md` + `backend/swagger.json`
4. `7.securityDesignDocument.md`
5. `ISSUES.md`

### Làm frontend
1. `8.typeDesignDocument.md`
2. `3.screenTransactionDiagram.md` (route thật ở cuối)
3. `6.api-enhancement-summary.md`
4. `progress.md` (màn nào thật, màn nào mock UI)

### Product / QA
1. `VISION.md`
2. `1.businessRequirementDocumentVi.md`
3. `2.useCaseDiagramVi.md`
4. `progress.md` + `ISSUES.md`

## 4. Quy tắc cập nhật

- **Không lặp lại** schema SQL, danh sách endpoint hay type definitions trong doc. Link tới nguồn tự sinh.
- Thay đổi hành vi người dùng thấy được: cập nhật `progress.md`, và `0`/`3` nếu luồng đổi.
- Quyết định kiến trúc (chọn công nghệ, bỏ một lớp, đổi auth): thêm ADR trong `decisions/`, không chỉ sửa doc.
- Doc mô tả tính năng chưa xây: đánh dấu rõ `PRODUCT SPEC` hoặc chuyển sang `VISION.md`.
- Số liệu (test, route, model) phải kèm ngày đo; không viết "currently" mà không có mốc.

## 5. Kiểm tra tài liệu

```bash
tools/harness/doctor.sh          # yêu cầu các file state + docs index tồn tại
tools/harness/checks.sh          # link nội bộ trong documents/ phải resolve
```

Link trong Markdown được kiểm tra theo đường dẫn tương đối; anchor (`#...`) bị bỏ qua.
