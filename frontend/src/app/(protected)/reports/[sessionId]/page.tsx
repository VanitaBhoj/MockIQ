import { FeedbackReportPageContent } from '@/features/feedback-report/components/feedback-report-page-content';

export default async function ReportPage({
  params,
}: {
  params: Promise<{ sessionId: string }>;
}) {
  const { sessionId } = await params;

  return <FeedbackReportPageContent sessionId={sessionId} />;
}
