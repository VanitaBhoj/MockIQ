'use client';

import { ClipboardCheck, Star, UserCheck, Users } from 'lucide-react';
import { ErrorState } from '@/components/common/error-state';
import { PageHeader } from '@/components/layout/page-header';
import { useAuth } from '@/providers/auth-provider';
import { ActivityList } from '@/features/operational-dashboard/components/activity-list';
import { OperationalDashboardSkeleton } from '@/features/operational-dashboard/components/dashboard-skeleton';
import { MetricCard } from '@/features/operational-dashboard/components/metric-card';
import { PermissionDenied } from '@/features/operational-dashboard/components/permission-denied';
import { useCoachDashboardQuery } from '@/features/operational-dashboard/api/operational-dashboard.queries';
import { normalizeApiError } from '@/services/api-client';

export function CoachDashboardContent() {
  const { user, isLoading } = useAuth();
  const allowed = user?.role === 'COACH';
  const dashboardQuery = useCoachDashboardQuery(Boolean(allowed));

  if (isLoading) {
    return (
      <>
        <PageHeader title="Coach Dashboard" description="Loading coach workspace." />
        <OperationalDashboardSkeleton />
      </>
    );
  }

  if (!allowed) {
    return (
      <>
        <PageHeader title="Coach Dashboard" description="Review assigned candidates and evaluation activity." />
        <PermissionDenied description="Only users with the Coach role can access this dashboard." />
      </>
    );
  }

  if (dashboardQuery.isLoading) {
    return (
      <>
        <PageHeader title="Coach Dashboard" description="Review assigned candidates and evaluation activity." />
        <OperationalDashboardSkeleton />
      </>
    );
  }

  if (dashboardQuery.isError) {
    return (
      <>
        <PageHeader title="Coach Dashboard" />
        <ErrorState
          title="Unable to load coach dashboard"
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
        <PageHeader title="Coach Dashboard" />
        <ErrorState title="No dashboard data" message="The coach dashboard response did not include data." />
      </>
    );
  }

  return (
    <>
      <PageHeader title="Coach Dashboard" description="Review assigned candidates and evaluation activity." />
      <div className="grid gap-5">
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <MetricCard title="Assigned candidates" value={dashboard.overview.assignedCandidates} icon={Users} />
          <MetricCard title="Pending reviews" value={dashboard.overview.pendingReviews} icon={ClipboardCheck} />
          <MetricCard title="Completed evaluations" value={dashboard.overview.evaluationsCompleted} icon={UserCheck} />
          <MetricCard
            title="Average candidate score"
            value={dashboard.performance.averageCandidateScore === null ? 'N/A' : `${dashboard.performance.averageCandidateScore}%`}
            icon={Star}
          />
        </div>
        <ActivityList activities={dashboard.recentActivities} />
      </div>
    </>
  );
}
