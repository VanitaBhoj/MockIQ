'use client';

import { BarChart3, CheckCircle2, ClipboardList, Percent, PlayCircle, Trophy } from 'lucide-react';
import { ErrorState } from '@/components/common/error-state';
import { PageHeader } from '@/components/layout/page-header';
import { useCandidateDashboardQuery, useDashboardAnalyticsQueries } from '@/features/dashboard/api/dashboard.queries';
import { DashboardSkeleton } from '@/features/dashboard/components/dashboard-skeleton';
import { InterviewActivityChart } from '@/features/dashboard/components/charts/interview-activity-chart';
import { PracticeProgressCard } from '@/features/dashboard/components/practice-progress-card';
import { ProfileCompletionReminder } from '@/features/dashboard/components/profile-reminder';
import { RecentActivityList } from '@/features/dashboard/components/recent-activity-list';
import { RecommendedNextAction } from '@/features/dashboard/components/recommended-next-action';
import { ScoreTrendChart } from '@/features/dashboard/components/charts/score-trend-chart';
import { SummaryCard } from '@/features/dashboard/components/summary-card';
import { WelcomeSection } from '@/features/dashboard/components/welcome-section';
import { formatScore, formatSignedPercent } from '@/features/dashboard/lib/dashboard-format';
import { InterviewHistoryCard } from '@/features/live-interview/components/interview-history-card';

export function DashboardPageContent() {
  const dashboardQuery = useCandidateDashboardQuery();
  const [scoreTrendQuery, interviewTrendQuery, practiceProgressQuery] = useDashboardAnalyticsQueries();

  const isLoading =
    dashboardQuery.isLoading || scoreTrendQuery.isLoading || interviewTrendQuery.isLoading || practiceProgressQuery.isLoading;
  const hasError =
    dashboardQuery.isError || scoreTrendQuery.isError || interviewTrendQuery.isError || practiceProgressQuery.isError;

  const retry = () => {
    void dashboardQuery.refetch();
    void scoreTrendQuery.refetch();
    void interviewTrendQuery.refetch();
    void practiceProgressQuery.refetch();
  };

  if (isLoading) {
    return <DashboardSkeleton />;
  }

  if (hasError || !dashboardQuery.data) {
    return (
      <ErrorState
        title="Dashboard could not be loaded"
        message="Please try again."
        actionLabel="Retry"
        onAction={retry}
      />
    );
  }

  const dashboard = dashboardQuery.data;

  return (
    <>
      <PageHeader title="Dashboard" description="Track interview preparation progress from your real activity." />
      <div className="grid gap-5">
        <WelcomeSection />
        <ProfileCompletionReminder />

        <section className="grid gap-4 md:grid-cols-3">
          <SummaryCard
            title="Total interviews"
            value={String(dashboard.overview.totalInterviews)}
            description={`${dashboard.overview.completedInterviews} completed`}
            icon={ClipboardList}
          />
          <SummaryCard
            title="Active interviews"
            value={String(dashboard.overview.activeInterviews)}
            description="In progress or pending"
            icon={PlayCircle}
          />
          <SummaryCard
            title="Completed practice tasks"
            value={String(dashboard.practice.completedTasks)}
            description={`${dashboard.practice.pendingTasks} pending`}
            icon={CheckCircle2}
          />
        </section>

        <section className="grid gap-4 md:grid-cols-3">
          <SummaryCard title="Average score" value={formatScore(dashboard.performance.averageScore)} icon={Percent} />
          <SummaryCard title="Best score" value={formatScore(dashboard.performance.bestScore)} icon={Trophy} />
          <SummaryCard
            title="Latest score"
            value={formatScore(dashboard.performance.latestScore)}
            description={`Improvement ${formatSignedPercent(dashboard.performance.improvementPercentage)}`}
            icon={BarChart3}
          />
        </section>

        <section className="grid gap-5 xl:grid-cols-2">
          <ScoreTrendChart data={scoreTrendQuery.data} />
          <InterviewActivityChart data={interviewTrendQuery.data} />
        </section>

        <section className="grid gap-5 xl:grid-cols-[0.8fr_1.2fr]">
          <div className="grid gap-5">
            <PracticeProgressCard data={practiceProgressQuery.data} />
            <RecommendedNextAction dashboard={dashboard} />
          </div>
          <RecentActivityList activities={dashboard.recentActivity} />
        </section>
        <InterviewHistoryCard />
      </div>
    </>
  );
}
