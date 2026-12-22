import type { QuestionSection } from '@tacolearn/contracts';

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
  { value: 'READING', label: 'Đọc hiểu' },
  { value: 'LISTENING', label: 'Nghe hiểu' },
];

export const EXAM_LEVELS = ['N1', 'N2', 'N3'] as const;

export const EXAM_TYPE_LABELS: Record<string, string> = {
  OFFICIAL: 'Đề chính thức',
  MOCK: 'Đề mô phỏng',
};
