# 05 — Thế nào là một harness tốt?

## 1. Định nghĩa ngắn

> Harness tốt làm **việc đúng dễ**, **việc sai khó**, và **lỗi chỉ đúng chỗ**.

Nó không làm model thông minh hơn. Nó làm kết quả **ổn định hơn**, **giải thích được**, và **lặp lại được**.

## 2. Mười hai tiêu chí

| # | Tiêu chí | Câu hỏi kiểm |
|---|---|---|
| 1 | Deterministic | Cùng input có cùng kết quả? |
| 2 | Isolated | Test/agent có giẫm state nhau? |
| 3 | Fast feedback | Lỗi được phát hiện trong giây/phút? |
| 4 | End-to-end | Có chứng minh hành vi thật? |
| 5 | Observable | Có log/trace/artifact? |
| 6 | Evidence-based | “Done” có lệnh + output? |
| 7 | Scoped | Một feature/lần, file ownership rõ? |
| 8 | Stateful | Session sau tiếp tục được? |
| 9 | Secure | Không PII/secret, không remote bừa? |
| 10 | Maintainable | Thêm test mới không copy 200 dòng? |
| 11 | Model-agnostic | Không phụ thuộc Claude/Codex/DeepSeek? |
| 12 | Anti-Goodhart | Test không bị “học vẹt”? |

## 3. Metric nên đo

| Metric | Cách đo | Mục tiêu gợi ý |
|---|---|---|
| Time-to-green | Từ checkout đến gate xanh | < 10 phút |
| Flake rate | % lần chạy đỏ không do code | < 2% |
| Escaped defects | Bug lọt qua gate | giảm dần |
| Intervention count | Số lần người phải sửa | giảm dần |
| Rework rate | % task phải làm lại | < 10% |
| Cost/task | Token + CI + thời gian | biết và kiểm soát |
| Pass rate hidden tests | Task eval | tăng dần |
| Coverage theo seam | seam nào có test | 100% seam quan trọng |

Không tối ưu một metric đơn lẻ. Xem cùng lúc pass rate, flake, cost, rework.

## 4. Anti-pattern

1. **Prompt khổng lồ** — không ai đọc, model bỏ qua.
2. **Test mock mọi thứ** — xanh nhưng app không chạy.
3. **Test phụ thuộc seed id** — đổi seed là đỏ.
4. **Retry mù** — che flake, tăng thời gian.
5. **Chạy full suite mỗi edit** — chậm, mất feedback loop.
6. **Agent tự chấm** — overconfidence.
7. **Không có state** — session sau làm lại.
8. **Remote production làm test DB** — nguy hiểm.
9. **Không có DoD** — “done” cảm tính.
10. **Graph hoá mọi thứ** — orchestration tax.
11. **Nhiều nguồn sự thật** — docs/code/issue lệch nhau.
12. **Harness chỉ chạy trên máy một người**.

## 5. Maturity model

| Mức | Đặc điểm | Taco-beauty |
|---|---|---|
| **L0** | Làm tay, không script | — |
| **L1** | Có script/seed cơ bản | — |
| **L2** | E2E + CI cơ bản, state file | Đang ở đây |
| **L3** | Isolated env, evidence, maker-checker, role e2e | Mục tiêu pilot |
| **L4** | Recursive harness optimization, eval suite | Tương lai |

## 6. Rubric chấm 5 subsystem (0–5)

| Điểm | Ý nghĩa |
|---|---|
| 0 | Không có |
| 1 | Có nhưng không dùng |
| 2 | Dùng một phần, không đáng tin |
| 3 | Dùng được, còn lỗ hổng |
| 4 | Tốt, có bằng chứng |
| 5 | Xuất sắc, có metric + audit định kỳ |

Cách chấm:

- Instructions: đọc AGENTS.md, thử làm theo.
- Tools: thử chạy command/test/browser.
- Environment: clean checkout → verify.
- State: giả lập session mới, xem có tiếp tục được.
- Feedback: cố tình làm sai, xem test có bắt.
- Scope: đưa task mơ hồ, xem agent có mở rộng.
- Lifecycle: kết thúc session, xem handoff.

## 7. Harness tốt theo từng vai

- **Developer:** một lệnh verify, lỗi rõ, không flake.
- **Reviewer:** diff nhỏ, evidence, test đúng seam.
- **Agent:** đọc được state, biết done, không bị cấm tool cần thiết.
- **Ops:** CI tái lập, artifact, secret an toàn.
- **Product:** tin được “done”, ít rework.

## 8. Bài tập

1. Chấm repo hiện tại theo rubric 7 subsystem.
2. Chọn điểm thấp nhất, cải thiện trong 1 giờ, đo lại.
3. Viết 3 anti-pattern đang có trong repo và cách sửa.
