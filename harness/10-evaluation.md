# 10 — Evaluation: đo harness, không chỉ tin harness

## 1. Test vs eval

| Test | Eval |
|---|---|
| Kiểm một hành vi đã biết | Đo năng lực trên task chưa biết |
| Pass/fail | Score/rubric/pass@k |
| Deterministic | Có variance |
| CI gate | Benchmark/lab |

Test là một phần của eval, nhưng eval rộng hơn: task suite, môi trường, judge, report.

## 2. Thành phần eval harness

```text
Task set + environment + agent + tools + judge + rubric + metrics + report
```

Thiếu judge/rubric, bạn chỉ có demo.

## 3. Task set

- Lấy từ bug/task thật.
- Mỗi task có:
  - input/repo state
  - yêu cầu
  - hidden tests/acceptance
  - budget
  - môi trường
- Chia train/test nếu tối ưu harness.
- Không để agent thấy đáp án/rubric.

## 4. Judge

- Native judge (TypeSafe, OpenAI Decisions…) hoặc rubric + model.
- Phải calibrate; test judge trên case biết trước.
- Chấm theo tiêu chí, không chỉ “đúng/sai”.
- Với code: ưu tiên hidden tests hơn judge văn.

## 5. Metric

- **pass@1 / pass@k**.
- **Partial pass** cho task nhiều phần.
- **Cost/task** (token, thời gian, CI).
- **Intervention count**.
- **Rework rate**.
- **Flake rate**.
- **Escaped defects**.

Không tối ưu một metric. Xem tradeoff.

## 6. Ablation harness

Giữ model/task cố định, bỏ từng subsystem:

- Instructions.
- Tools.
- Environment.
- State.
- Feedback.
- Scope.
- Lifecycle.

Đo delta. Nhưng muốn tìm bottleneck, đọc failure log và phân loại:

- Task mơ hồ?
- Thiếu context?
- Env không tái lập?
- Thiếu feedback?
- State hỏng?

Ablation chỉ là bằng chứng phụ.

## 7. Recursive harnessing (Harness²)

Chỉ dùng khi:

- Có task suite ổn định.
- Có judge tin cậy.
- Có budget.
- Có cách chặn truy cập đáp án.

Quy trình:

```text
Propose harness edits
  → Probe trên cùng task
  → Compose từ behavioral contrast
  → Adopt + reflect lesson
```

Rủi ro:

- Overfit task.
- Judge thiên vị.
- Executor tải rubric/đáp án.
- Cost tăng nhanh.
- Harness phình.

## 8. Eval cho taco-beauty

Giai đoạn đầu:

- 10–20 task từ bug thật.
- Hidden tests: backend e2e/Playwright.
- Score: pass + intervention + cost.
- Không dùng benchmark public làm chuẩn duy nhất.

Ví dụ task:

1. Fix notifications 500.
2. Favorite UNCLAIMED.
3. Auth reset redirect.
4. Booking 409 message.
5. Admin mobile overflow.

Mỗi task có test đỏ trước, test xanh sau, và evidence.

## 9. Goodhart

- Nếu chỉ đo “test pass”, agent có thể sửa test.
- Nếu chỉ đo “diff nhỏ”, agent có thể không sửa đủ.
- Nếu chỉ đo “nhanh”, agent bỏ verification.

Dùng nhiều metric + hidden tests + review.

## 10. Checklist eval

- [ ] Task set đại diện.
- [ ] Hidden acceptance.
- [ ] Judge/rubric calibrated.
- [ ] Môi trường tái lập.
- [ ] Không lộ đáp án.
- [ ] Metric đa chiều.
- [ ] Report có artifact.
- [ ] Có baseline.
- [ ] Có seed cố định.
- [ ] Có human review cho case mơ hồ.
