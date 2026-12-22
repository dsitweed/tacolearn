import type { ExamSummaryView as Exam } from '@tacolearn/contracts';
import { BookOpen, CalendarDays, Clock, FileText } from 'lucide-react';
import Link from 'next/link';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  EXAM_TYPE_LABELS,
  SECTION_LABELS,
} from '@/features/exams/lib/examMeta';

interface ExamCardProps {
  exam: Exam;
}

function levelColor(level: string) {
  switch (level) {
    case 'N1':
      return 'bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-200';
    case 'N2':
      return 'bg-orange-100 text-orange-800 dark:bg-orange-950 dark:text-orange-200';
    case 'N3':
      return 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-200';
    default:
      return 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200';
  }
}

function examPeriod(exam: Exam) {
  if (exam.year === null) {
    return null;
  }
  return exam.month ? `Tháng ${exam.month}/${exam.year}` : `${exam.year}`;
}

export function ExamCard({ exam }: ExamCardProps) {
  const period = examPeriod(exam);

  return (
    <Card className="group flex flex-col border-slate-200/80 transition-shadow duration-200 hover:shadow-md dark:border-slate-800">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <CardTitle className="group-hover:text-primary line-clamp-2 text-base leading-snug font-semibold transition-colors dark:group-hover:text-white">
              {exam.title}
            </CardTitle>
            {exam.description && (
              <p className="text-muted-foreground mt-2 line-clamp-2 text-sm">
                {exam.description}
              </p>
            )}
          </div>
          <Badge className={`${levelColor(exam.jlptLevel)} font-semibold`}>
            {exam.jlptLevel}
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="flex-1 space-y-4 pb-3">
        <div className="flex flex-wrap gap-1.5">
          {exam.sections.map((section) => (
            <Badge
              key={section}
              variant="secondary"
              className="text-[11px] font-medium"
            >
              {SECTION_LABELS[section]}
            </Badge>
          ))}
        </div>

        <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
          <div className="flex items-center gap-2">
            <FileText className="text-muted-foreground size-4 shrink-0" />
            <div>
              <dt className="text-muted-foreground text-xs">Loại</dt>
              <dd className="font-medium">
                {EXAM_TYPE_LABELS[exam.type] ?? 'Đề thi'}
              </dd>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Clock className="text-muted-foreground size-4 shrink-0" />
            <div>
              <dt className="text-muted-foreground text-xs">Thời gian</dt>
              <dd className="font-medium">
                {exam.durationMinutes
                  ? `${exam.durationMinutes} phút`
                  : 'Không giới hạn'}
              </dd>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <BookOpen className="text-muted-foreground size-4 shrink-0" />
            <div>
              <dt className="text-muted-foreground text-xs">Số câu</dt>
              <dd className="font-medium">{exam.totalQuestions} câu</dd>
            </div>
          </div>

          {period && (
            <div className="flex items-center gap-2">
              <CalendarDays className="text-muted-foreground size-4 shrink-0" />
              <div>
                <dt className="text-muted-foreground text-xs">Kỳ thi</dt>
                <dd className="font-medium">{period}</dd>
              </div>
            </div>
          )}
        </dl>
      </CardContent>

      <CardFooter className="border-t border-slate-100 pt-3 dark:border-slate-800">
        <Button asChild size="sm" className="w-full">
          <Link href={`/dashboard/exams/${exam.id}`}>Làm đề thi</Link>
        </Button>
      </CardFooter>
    </Card>
  );
}
