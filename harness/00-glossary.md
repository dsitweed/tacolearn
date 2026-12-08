# Glossary — từ vựng harness

Từ tiếng Anh giữ nguyên khi là thuật ngữ; giải thích ngắn, kèm ngữ cảnh taco-beauty.

## A–C

**Ablation** — Bỏ từng thành phần harness để đo mức đóng góp. Dùng để trả lời “thành phần nào đang đáng tiền”, không tự chứng minh nguyên nhân.

**Agent harness** — Hệ thống quanh model để nó hành động như agent: prompt, tool, memory, state, verification, orchestration.

**AGENTS.md** — File hướng dẫn agent ở cấp repo/user. Nên là “bản đồ”, không phải bách khoa toàn thư.

**Artifact** — Bằng chứng sinh ra khi chạy: test report, trace, screenshot, log, coverage, JUnit XML.

**Capability seam** — Ranh giới ổn định cho một năng lực (filesystem, LSP, provider, tool). DeepSeek Harness dùng triết lý này.

**Compaction** — Nén context khi hội thoại dài. Phải giữ state quan trọng, không chỉ cắt token.

**Context engineering** — Thiết kế cái gì vào context, thứ tự nào, khi nào đọc thêm. Tiền thân của harness engineering.

**CI/CD harness** — Hạ tầng pipeline: lint, test, build, deploy, artifact, secret. Harness Open Source là một ví dụ.

## D–H

**Definition of Done (DoD)** — Điều kiện khách quan để coi task xong. Phải chạy được, không phải cảm nhận.

**Deterministic** — Cùng input, cùng kết quả. Test harness cần thời gian, DB, network, thứ tự ổn định.

**Eval harness** — Hạ tầng đánh giá agent/model: task set, môi trường, judge, rubric, score, report.

**Evaluator** — Thành phần chấm/kiểm tra, tách khỏi generator. Có thể là test, hidden tests, judge, hoặc agent review.

**Feature list** — Danh sách feature machine-readable, có trạng thái và tiêu chí done. Ví dụ `feature_list.json`.

**Feedback loop** — Vòng lặp: làm → chạy kiểm tra → đọc lỗi → sửa. ROI cao nhất trong harness.

**Fixture** — Dữ liệu/môi trường chuẩn bị trước cho test. Ví dụ salon, stylist, menu, shift.

**Flake** — Test lúc xanh lúc đỏ không do thay đổi code. Phải sửa nguyên nhân, không retry mù.

**Goodhart’s law** — Khi một metric thành mục tiêu, nó bị “game”. Test phải chặn hành vi giả đạt.

**Graph engineering** — Mô hình workflow thành graph: node, edge, shared state, routing, human approval.

**Guardrail** — Ràng buộc an toàn: quyền tool, approval, scope, policy, budget.

**Harness** — Toàn bộ hệ thống ngoài model giúp model làm việc tin cậy. Ba nghĩa: agent, test, CI/CD.

**Harness engineering** — Thiết kế, xây, đo và bảo trì harness.

**Hidden test** — Test agent không thấy trước, dùng để chống overfit.

**Human-in-the-loop (HITL)** — Con người duyệt ở điểm quan trọng: deploy, migration, tiền, PII.

## I–P

**Judge** — Model/hệ thống chấm đầu ra theo rubric. Cần calibation và chống truy cập đáp án.

**Lifecycle** — Vòng đời session: init → chọn feature → làm → verify → ghi state → handoff.

**Loop engineering** — Thiết kế vòng lặp tự động (goal/timer/maker-checker) thay vì prompt từng bước.

**Maker-checker** — Một bên làm, một bên kiểm tra độc lập. Tốt hơn agent tự chấm mình.

**Maturity model** — Mức trưởng thành harness: L0 thủ công → L4 tối ưu đệ quy.

**Mutation testing** — Sửa code/constraint để thấy test có đỏ không. Chứng minh test thực sự bắt lỗi.

**Orchestration tax** — Chi phí phối hợp nhiều agent/node: latency, conflict, state, chi phí. Graph chỉ đáng khi lợi ích > tax.

**pass@k** — Xác suất có ít nhất một kết quả đúng trong k lần thử. Dùng cho eval agent.

**Plugin/microkernel** — Kiến trúc trong đó mọi năng lực là plugin sau một kernel nhỏ. DeepSeek Harness.

**Progress log** — File ghi đã làm/đang làm/kế tiếp, để session sau tiếp tục.

**Prompt engineering** — Viết prompt tốt. Không đủ để tạo reliability.

## Q–Z

**Rubric** — Thang điểm/tiêu chí cho judge hoặc review.

**Sandbox** — Môi trường cô lập cho agent chạy tool.

**Scope** — Giới hạn task: một feature/lần, file ownership, definition of done.

**Session handoff** — Bản ghi bàn giao cuối session: trạng thái, quyết định, việc còn treo, cảnh báo.

**State** — Trạng thái bền vững trên đĩa: feature list, progress, git, task ledger.

**StorageState (Playwright)** — Snapshot cookie/localStorage để tái sử dụng phiên đăng nhập, giảm login lặp.

**Test harness** — Hạ tầng chạy test: environment, fixture, auth, driver, assertion, orchestration, report.

**Tool schema** — Đặc tả tool cho model: tên, tham số, mô tả, lỗi. Schema tốt giảm lỗi gọi tool.

**Verification** — Kiểm tra khách quan: lint, typecheck, unit, integration, e2e, smoke, axe, DB invariant.

**Worktree** — Bản checkout git riêng cho một task, tránh agent giẫm file/state của nhau.
