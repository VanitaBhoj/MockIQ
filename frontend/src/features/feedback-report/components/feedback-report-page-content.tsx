'use client';

import type { Route } from 'next';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { BarChart3, Lightbulb, Printer, Target, TriangleAlert } from 'lucide-react';
import { EmptyState } from '@/components/common/empty-state';
import { ErrorState } from '@/components/common/error-state';
import { PageHeader } from '@/components/layout/page-header';
import { Button } from '@/components/ui/button';
import { CommunicationFeedbackPanel } from '@/features/feedback-report/components/communication-feedback-panel';
import { EvaluationExplanation } from '@/features/feedback-report/components/evaluation-explanation';
import { GenerateEvaluationState } from '@/features/feedback-report/components/generate-evaluation-state';
import { GenerateReportState } from '@/features/feedback-report/components/generate-report-state';
import { OverallScoreCard } from '@/features/feedback-report/components/overall-score-card';
import { QuestionFeedbackList } from '@/features/feedback-report/components/question-feedback-list';
import { ReportListSection } from '@/features/feedback-report/components/report-list-section';
import { ReportSkeleton } from '@/features/feedback-report/components/report-skeleton';
import { ScoreBreakdownChart } from '@/features/feedback-report/components/score-breakdown-chart';
import {
  useEvaluationQuery,
  useFeedbackReportQuery,
  useGenerateEvaluationMutation,
  useGenerateFeedbackReportMutation,
  useLatestEvaluatedSessionQuery,
} from '@/features/feedback-report/api/feedback-report.queries';
import { normalizeApiError } from '@/services/api-client';

const getLatestEvaluatedSessionId = (points: Array<{ sessionId: string; evaluatedAt: string }>) =>
  [...points].sort((left, right) => new Date(right.evaluatedAt).getTime() - new Date(left.evaluatedAt).getTime())[0]?.sessionId ?? null;

export function FeedbackReportPageContent({ sessionId }: { sessionId: string }) {
  const router = useRouter();
  const latestRequested = sessionId === 'latest';
  const latestQuery = useLatestEvaluatedSessionQuery(latestRequested);
  const latestSessionId = latestRequested ? getLatestEvaluatedSessionId(latestQuery.data?.points ?? []) : null;
  const resolvedSessionId = latestRequested ? latestSessionId : sessionId;
  const hasResolvedSession = Boolean(resolvedSessionId);
  const evaluationQuery = useEvaluationQuery(resolvedSessionId ?? sessionId, hasResolvedSession);
  const evaluation = evaluationQuery.data ?? null;
  const reportQuery = useFeedbackReportQuery(resolvedSessionId ?? sessionId, hasResolvedSession && Boolean(evaluation));
  const generateEvaluation = useGenerateEvaluationMutation(resolvedSessionId ?? sessionId);
  const generateReport = useGenerateFeedbackReportMutation(resolvedSessionId ?? sessionId);

  const evaluationError = evaluationQuery.error ? normalizeApiError(evaluationQuery.error) : null;
  const reportError = reportQuery.error ? normalizeApiError(reportQuery.error) : null;
  const evaluationNotFound = evaluationError?.code === 'EVALUATION_NOT_FOUND' || evaluationError?.status === 404;
  const reportNotFound = reportError?.code === 'FEEDBACK_REPORT_NOT_FOUND' || reportError?.status === 404;
  const report = reportQuery.data ?? null;

  useEffect(() => {
    if (latestRequested && latestSessionId) {
      router.replace(`/reports/${latestSessionId}` as Route);
    }
  }, [latestRequested, latestSessionId, router]);

  if (latestRequested && latestQuery.isLoading) {
    return (
      <>
        <PageHeader title="Feedback Report" description="Finding your latest evaluated session." />
        <ReportSkeleton />
      </>
    );
  }

  if (latestRequested && latestQuery.isError) {
    return (
      <>
        <PageHeader title="Feedback Report" description="Latest evaluated session" />
        <ErrorState
          title="Unable to find latest report"
          message={normalizeApiError(latestQuery.error).message}
          actionLabel="Retry"
          onAction={() => void latestQuery.refetch()}
        />
      </>
    );
  }

  if (latestRequested && !latestSessionId) {
    return (
      <>
        <PageHeader title="Feedback Report" description="Latest evaluated session" />
        <EmptyState
          icon={BarChart3}
          title="No evaluated session found"
          description="Complete an interview and generate its evaluation before opening the latest report."
        />
      </>
    );
  }

  if (evaluationQuery.isLoading || (evaluation && reportQuery.isLoading)) {
    return (
      <>
        <PageHeader title="Feedback Report" description={`Session ${resolvedSessionId ?? sessionId}`} />
        <ReportSkeleton />
      </>
    );
  }

  if (evaluationQuery.isError && evaluationNotFound) {
    return (
      <>
        <PageHeader title="Feedback Report" description={`Session ${resolvedSessionId ?? sessionId}`} />
        <GenerateEvaluationState
          isGenerating={generateEvaluation.isPending}
          onGenerate={() => generateEvaluation.mutate()}
        />
      </>
    );
  }

  if (evaluationQuery.isError) {
    return (
      <>
        <PageHeader title="Feedback Report" description={`Session ${resolvedSessionId ?? sessionId}`} />
        <ErrorState
          title="Unable to load evaluation"
          message={evaluationError?.message}
          actionLabel="Retry"
          onAction={() => void evaluationQuery.refetch()}
        />
      </>
    );
  }

  if (!evaluation) {
    return (
      <>
        <PageHeader title="Feedback Report" description={`Session ${resolvedSessionId ?? sessionId}`} />
        <GenerateReportState canGenerate={false} isGenerating={false} onGenerate={() => undefined} />
      </>
    );
  }

  if (reportQuery.isError && !reportNotFound) {
    return (
      <>
        <PageHeader title="Feedback Report" description={`Session ${resolvedSessionId ?? sessionId}`} />
        <ErrorState
          title="Unable to load feedback report"
          message={reportError?.message}
          actionLabel="Retry"
          onAction={() => void reportQuery.refetch()}
        />
      </>
    );
  }

  if (!report && reportNotFound) {
    return (
      <>
        <PageHeader title="Feedback Report" description={`Session ${resolvedSessionId ?? sessionId}`} />
        <div className="grid gap-5">
          <OverallScoreCard evaluation={evaluation} />
          <GenerateReportState
            canGenerate
            isGenerating={generateReport.isPending}
            onGenerate={() => generateReport.mutate()}
          />
        </div>
      </>
    );
  }

  return (
    <>
      <PageHeader
        title="Feedback Report"
        description={`Session ${resolvedSessionId ?? sessionId}`}
        actions={
          <div className="print-hide flex gap-2">
            <Button variant="outline" onClick={() => window.print()}><Printer className="h-4 w-4" />Export report</Button>
            <Button asChild variant="outline">
              <Link href={`/practice-plan?sessionId=${resolvedSessionId ?? sessionId}` as Route}>Practice plan</Link>
            </Button>
          </div>
        }
      />

      <div className="grid gap-5">
        <div className="grid gap-5 lg:grid-cols-[20rem_minmax(0,1fr)]">
          <OverallScoreCard evaluation={evaluation} />
          <EvaluationExplanation evaluation={evaluation} report={report} />
        </div>

        <div className="grid gap-5 lg:grid-cols-2">
          <ScoreBreakdownChart evaluation={evaluation} />
          <CommunicationFeedbackPanel feedback={null} canGenerate={false} />
        </div>

        <div className="grid gap-5 lg:grid-cols-3">
          <ReportListSection title="Strengths" items={report?.strengths ?? evaluation.strengths} icon={Target} />
          <ReportListSection title="Weaknesses" items={report?.weaknesses ?? evaluation.weaknesses} icon={TriangleAlert} />
          <ReportListSection title="Improvement suggestions" items={report?.suggestions ?? evaluation.suggestions} icon={Lightbulb} />
        </div>

        <QuestionFeedbackList evaluation={evaluation} report={report} />
      </div>
    </>
  );
}
