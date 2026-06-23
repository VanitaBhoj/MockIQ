import { LiveInterviewPageContent } from '@/features/live-interview/components/live-interview-page-content';

export default async function LiveInterviewPage({ params }: { params: Promise<{ interviewId: string }> }) {
  const { interviewId } = await params;
  return <LiveInterviewPageContent interviewId={interviewId} />;
}
