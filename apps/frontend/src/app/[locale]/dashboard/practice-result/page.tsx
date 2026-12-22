import { PracticeResultContent } from './PracticeResultContent';

interface PracticeResultPageProps {
  searchParams: Promise<{ sessionId?: string }>;
}

export default async function PracticeResultPage({
  searchParams,
}: PracticeResultPageProps) {
  const { sessionId } = await searchParams;

  return <PracticeResultContent sessionId={sessionId ?? null} />;
}
