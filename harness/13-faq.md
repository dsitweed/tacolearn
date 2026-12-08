# 13 — FAQ và hiểu lầm

### 1. Harness có phải prompt không?

Không. Prompt là một phần của instructions. Harness còn tool, env, state, feedback, scope, lifecycle.

### 2. Có cần model mạnh hơn không?

Model mạnh giúp trần cao hơn, nhưng harness kém vẫn làm kết quả dao động. Sửa harness thường rẻ hơn đổi model.

### 3. Unit test xanh là đủ chưa?

Chưa. Unit test mock dependency nên không bắt được lỗi tích hợp, config, DB, e2e. Cần nhiều tầng.

### 4. Có nên để agent tự chấm?

Không. Agent có thiên lệch tự đánh giá cao. Tách generator/evaluator hoặc dùng test độc lập.

### 5. Test nhiều có phải harness tốt?

Không. Test phải đúng seam, deterministic, có ý nghĩa. Nhiều test flaky còn tệ hơn ít test tốt.

### 6. Có nên mock API trong Playwright?

Chỉ khi test trạng thái UI (loading/empty/error) hoặc case không thể tạo dữ liệu. Luồng thật nên dùng backend thật.

### 7. Có nên dùng production DB để test?

Không. Dùng Postgres 17 dùng-một-lần. Write test trên production là rủi ro dữ liệu.

### 8. Có nên chạy full suite mỗi lần sửa?

Không. Chạy test hẹp của task + caller; full gate ở cuối wave.

### 9. Khi nào dùng graph?

Khi có nhiều lane song song, shared state, rollback, human approval. Một loop tuyến tính thường đủ.

### 10. Có nên bê DeepSeek Harness vào repo?

Không. Học kiến trúc plugin/seam; backend Nest không cần runtime đó.

### 11. Có nên self-host Harness Open Source?

Không ở quy mô này. GitHub Actions + Render + Vercel đủ; chi phí vận hành lớn hơn lợi ích.

### 12. Có nên chạy Harness² ngay?

Không. Cần task suite, judge, budget, chống lộ đáp án. Trước đó hãy làm verify loop và state.

### 13. Làm sao biết harness đang tốt lên?

Đo: time-to-green, flake rate, intervention count, rework, escaped defects, cost. Kèm review failure log.

### 14. Harness có cần audit không?

Có. Harness rot như code. Audit 5 subsystem định kỳ, đặc biệt sau khi đổi stack/CI/auth.

### 15. Bắt đầu từ đâu nếu repo chưa có gì?

Theo thứ tự: init/verify → AGENTS.md → feature/progress → một e2e thật → CI. Đừng bắt đầu bằng graph.

### 16. Làm sao tránh agent “done khống”?

Definition of done khách quan + test đa tầng + evidence + evaluator độc lập.

### 17. Làm sao tránh flake?

Wait theo điều kiện, unique data, isolated DB, freeze clock, stable selector, cleanup. Không retry mù.

### 18. Làm sao tránh agent sửa quá nhiều?

Scope một feature, file ownership, worktree, commit nhỏ, review diff.

### 19. State nên nằm ở đâu?

Trong repo: `feature_list.json`, `progress.md`, git log, task ledger. Không trong chat.

### 20. Harness nào cũng cần 5 subsystem?

Có thể gộp, nhưng thiếu hẳn một cái sẽ lộ: không instruction → đoán; không state → làm lại; không verification → done khống; không scope → overreach; không lifecycle → session sau hỏng.
