import { InterviewArenaPageContent } from '@/features/interview-arena/components/interview-arena-page-content';

export default async function InterviewSessionPage({
  params,
}: {
  params: Promise<{ sessionId: string }>;
}) {
  const { sessionId } = await params;

  return <InterviewArenaPageContent sessionId={sessionId} />;
}
