'use client';

import type { Route } from 'next';
import Link from 'next/link';
import { ArrowRight, ClipboardList, Database, FileQuestion, ShieldCheck, Users } from 'lucide-react';
import { EmptyState } from '@/components/common/empty-state';
import { ErrorState } from '@/components/common/error-state';
import { PageHeader } from '@/components/layout/page-header';
import { useAuth } from '@/providers/auth-provider';
import { PlatformActivityChart } from '@/features/operational-dashboard/components/charts/platform-activity-chart';
import { QuestionBankChart } from '@/features/operational-dashboard/components/charts/question-bank-chart';
import { OperationalDashboardSkeleton } from '@/features/operational-dashboard/components/dashboard-skeleton';
import { MetricCard } from '@/features/operational-dashboard/components/metric-card';
import { PermissionDenied } from '@/features/operational-dashboard/components/permission-denied';
import { useAdminDashboardQuery } from '@/features/operational-dashboard/api/operational-dashboard.queries';
import { normalizeApiError } from '@/services/api-client';
import { AdminContentManager } from '@/features/placement-content/components/admin-content-manager';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { InterviewHistoryCard } from '@/features/live-interview/components/interview-history-card';

export function AdminDashboardContent() {
  const { user, isLoading } = useAuth();
  const allowed = user?.role === 'CONTENT_ADMIN';
  const dashboardQuery = useAdminDashboardQuery(Boolean(allowed));

  if (isLoading) {
    return (
      <>
        <PageHeader title="Admin Dashboard" description="Loading administrative metrics." />
        <OperationalDashboardSkeleton />
      </>
    );
  }

  if (!allowed) {
    return (
      <>
        <PageHeader title="Admin Dashboard" description="Monitor platform operations." />
        <PermissionDenied description="Only users with the Content Admin role can access this dashboard." />
      </>
    );
  }

  if (dashboardQuery.isLoading) {
    return (
      <>
        <PageHeader title="Admin Dashboard" description="Monitor platform operations." />
        <OperationalDashboardSkeleton />
      </>
    );
  }

  if (dashboardQuery.isError) {
    return (
      <>
        <PageHeader title="Admin Dashboard" />
        <ErrorState
          title="Unable to load admin dashboard"
          message={normalizeApiError(dashboardQuery.error).message}
          actionLabel="Retry"
          onAction={() => void dashboardQuery.refetch()}
        />
      </>
    );
  }

  const dashboard = dashboardQuery.data;

  if (!dashboard) {
    return (
      <>
        <PageHeader title="Admin Dashboard" />
        <ErrorState title="No dashboard data" message="The admin dashboard response did not include data." />
      </>
    );
  }

  const statusData = [
    { status: 'Active', count: dashboard.questionBank.activeQuestions },
    { status: 'Draft', count: dashboard.questionBank.draftQuestions },
    { status: 'Archived', count: dashboard.questionBank.archivedQuestions },
  ];

  return (
    <>
      <PageHeader title="Admin Dashboard" description="Monitor platform operations." />
      <div className="grid gap-6">
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <MetricCard title="Total users" value={dashboard.overview.totalUsers} icon={Users} />
          <MetricCard title="Total candidates" value={dashboard.overview.totalCandidates} icon={Users} />
          <MetricCard title="Interview sessions" value={dashboard.overview.totalSessions} icon={ClipboardList} />
          <MetricCard title="Evaluations" value={dashboard.overview.totalEvaluations} icon={ShieldCheck} />
        </div>

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <MetricCard title="Total questions" value={dashboard.questionBank.totalQuestions} icon={FileQuestion} />
          <MetricCard title="Active questions" value={dashboard.questionBank.activeQuestions} icon={FileQuestion} />
          <MetricCard title="Draft questions" value={dashboard.questionBank.draftQuestions} icon={FileQuestion} />
          <MetricCard title="Archived questions" value={dashboard.questionBank.archivedQuestions} icon={FileQuestion} />
        </div>

        <section>
          <div className="mb-4"><h2 className="text-xl font-semibold tracking-tight">Platform management</h2><p className="mt-1 text-sm text-muted-foreground">Operational entry points backed by current platform data.</p></div>
          <div className="grid gap-4 md:grid-cols-2">
            <Card><CardHeader><div className="flex items-start justify-between gap-4"><div><CardTitle>User management</CardTitle><CardDescription>{dashboard.overview.totalUsers} registered users, including {dashboard.overview.totalCandidates} candidates.</CardDescription></div><span className="grid h-10 w-10 place-items-center rounded-xl bg-indigo-50 text-indigo-600"><Users className="h-5 w-5" /></span></div></CardHeader><CardContent><p className="text-sm leading-6 text-muted-foreground">The current API provides aggregate user data but does not expose a user directory or account-management actions.</p></CardContent></Card>
            <Card><CardHeader><div className="flex items-start justify-between gap-4"><div><CardTitle>Question management</CardTitle><CardDescription>{dashboard.questionBank.activeQuestions} active of {dashboard.questionBank.totalQuestions} total questions.</CardDescription></div><span className="grid h-10 w-10 place-items-center rounded-xl bg-indigo-50 text-indigo-600"><FileQuestion className="h-5 w-5" /></span></div></CardHeader><CardContent><Button asChild variant="outline"><Link href={'/questions' as Route}>Manage question bank<ArrowRight className="h-4 w-4" /></Link></Button></CardContent></Card>
          </div>
        </section>

        <AdminContentManager />

        <div className="grid gap-5 xl:grid-cols-2">
          <QuestionBankChart title="Questions by category" data={dashboard.questionBank.byCategory} labelKey="category" />
          <QuestionBankChart title="Questions by difficulty" data={dashboard.questionBank.byDifficulty} labelKey="difficulty" />
        </div>

        <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_22rem]">
          <PlatformActivityChart activity={dashboard.platformActivity} />
          <EmptyState
            icon={Database}
            title="Audit summary unavailable"
            description="The admin dashboard API records dashboard views in audit logs, but does not return audit activity summary data."
          />
        </div>

        <QuestionBankChart title="Questions by status" data={statusData} labelKey="status" />
        <InterviewHistoryCard admin />
      </div>
    </>
  );
}
