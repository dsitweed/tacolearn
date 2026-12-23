import { Info, RefreshCw, SlidersHorizontal } from 'lucide-react';

import { Button, Card } from '@/components/ui';

interface PracticeSetupPanelProps {
  level: string;
  onLevelChange: (lvl: string) => void;
  section: string;
  onSectionChange: (sec: string) => void;
  questionCount: number;
  onQuestionCountChange: (count: number) => void;
  onResetConfig: () => void;
  onRefreshQuestions: () => void;
}

const LEVELS = ['N5', 'N4', 'N3', 'N2', 'N1'];
const SECTIONS = [
  { id: 'VOCABULARY', label: 'Từ vựng' },
  { id: 'GRAMMAR', label: 'Ngữ pháp' },
  { id: 'KANJI', label: 'Hán tự' },
  { id: 'READING', label: 'Đọc hiểu' },
];
const COUNTS = [10, 20, 50];

export function PracticeSetupPanel({
  level,
  onLevelChange,
  section,
  onSectionChange,
  questionCount,
  onQuestionCountChange,
  onResetConfig,
  onRefreshQuestions,
}: PracticeSetupPanelProps) {
  const sectionLabel =
    SECTIONS.find((item) => item.id === section)?.label ?? section;

  return (
    <Card className="bg-surface-container-lowest mb-6 rounded-2xl border-slate-100 p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
      <div className="mb-4 flex items-center gap-2">
        <SlidersHorizontal className="text-primary size-5 dark:text-indigo-400" />
        <h3 className="font-heading text-primary text-base font-bold dark:text-white">
          Thiết lập phiên luyện tập
        </h3>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="flex flex-col gap-1.5">
          <label className="text-on-surface-variant text-[11px] font-bold tracking-wider uppercase">
            Trình độ JLPT
          </label>
          <div className="bg-surface-container-low grid grid-cols-5 gap-1 rounded-xl p-1 dark:bg-slate-800/40">
            {LEVELS.map((lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => onLevelChange(lvl)}
                className={`rounded-lg py-1.5 text-center text-xs font-semibold transition-all ${
                  level === lvl
                    ? 'bg-primary text-on-primary shadow-xs'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                {lvl}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-on-surface-variant text-[11px] font-bold tracking-wider uppercase">
            Phần thi
          </label>
          <div className="bg-surface-container-low grid grid-cols-4 gap-1 rounded-xl p-1 dark:bg-slate-800/40">
            {SECTIONS.map((sec) => (
              <button
                key={sec.id}
                type="button"
                onClick={() => onSectionChange(sec.id)}
                className={`truncate rounded-lg px-1 py-1.5 text-center text-xs font-semibold transition-all ${
                  section === sec.id
                    ? 'bg-primary text-on-primary shadow-xs'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                {sec.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-on-surface-variant text-[11px] font-bold tracking-wider uppercase">
            Số lượng câu hỏi
          </label>
          <div className="bg-surface-container-low grid grid-cols-3 gap-1 rounded-xl p-1 dark:bg-slate-800/40">
            {COUNTS.map((count) => (
              <button
                key={count}
                type="button"
                onClick={() => onQuestionCountChange(count)}
                className={`rounded-lg py-1.5 text-center text-xs font-semibold transition-all ${
                  questionCount === count
                    ? 'bg-primary text-on-primary shadow-xs'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                {count} câu
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="bg-surface-container-low/60 mt-4 flex flex-col items-start justify-between gap-3 rounded-xl border-t border-slate-100 p-3.5 pt-4 text-xs md:flex-row md:items-center dark:border-slate-800 dark:bg-slate-800/40">
        <div className="flex items-center gap-2.5">
          <Info className="text-secondary size-5 shrink-0 dark:text-emerald-400" />
          <span className="text-on-surface font-semibold dark:text-white">
            JLPT {level} · {sectionLabel} · {questionCount} câu
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-2 self-end md:self-auto">
          <Button
            variant="ghost"
            size="sm"
            onClick={onResetConfig}
            className="bg-surface-container text-on-surface hover:bg-surface-variant h-8 rounded-lg px-3 text-xs dark:bg-slate-800 dark:text-white"
          >
            Đặt lại
          </Button>

          <Button
            size="sm"
            onClick={onRefreshQuestions}
            className="bg-primary text-on-primary hover:bg-primary-container flex h-8 items-center gap-1.5 rounded-lg px-4 text-xs font-semibold shadow-2xs"
          >
            <RefreshCw className="size-3.5" />
            <span>Tải câu hỏi</span>
          </Button>
        </div>
      </div>
    </Card>
  );
}
