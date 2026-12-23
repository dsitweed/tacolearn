import type { ExamSummaryView, QuestionSection } from '@tacolearn/contracts';

export const SECTION_LABELS: Record<QuestionSection, string> = {
  VOCABULARY: 'Từ vựng',
  GRAMMAR: 'Ngữ pháp',
  KANJI: 'Hán tự',
  READING: 'Đọc hiểu',
  LISTENING: 'Nghe hiểu',
};

export const EXAM_SECTIONS: { value: QuestionSection; label: string }[] = [
  { value: 'VOCABULARY', label: 'Từ vựng' },
  { value: 'GRAMMAR', label: 'Ngữ pháp' },
  { value: 'KANJI', label: 'Hán tự' },
  { value: 'READING', label: 'Đọc hiểu' },
];

export const EXAM_LEVELS = ['N1', 'N2', 'N3', 'N4', 'N5'] as const;

/** Listening-only exams stay in the database but are not offered in v0.1.2. */
export function isDeferredExam(exam: Pick<ExamSummaryView, 'sections'>) {
  return (
    exam.sections.length > 0 &&
    exam.sections.every((section) => section === 'LISTENING')
  );
}

export const EXAM_TYPE_LABELS: Record<string, string> = {
  OFFICIAL: 'Đề chính thức',
  MOCK: 'Đề mô phỏng',
};
