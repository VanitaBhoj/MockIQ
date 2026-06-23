'use client';

import { RefreshCw, UserRound } from 'lucide-react';
import { EmptyState } from '@/components/common/empty-state';
import { ErrorState } from '@/components/common/error-state';
import { LoadingState } from '@/components/common/loading-state';
import { PageHeader } from '@/components/layout/page-header';
import { Button } from '@/components/ui/button';
import { useProfileQuery } from '@/features/profile/api/profile.queries';
import { ProfileCompletionCard } from '@/features/profile/components/profile-completion-card';
import { ProfileForm } from '@/features/profile/components/profile-form';

export function ProfilePageContent() {
  const profileQuery = useProfileQuery();

  if (profileQuery.isLoading) {
    return <LoadingState label="Loading profile" />;
  }

  if (profileQuery.isError) {
    return (
      <ErrorState
        title="Profile could not be loaded"
        message="Please try again."
        actionLabel="Retry"
        onAction={() => void profileQuery.refetch()}
      />
    );
  }

  if (!profileQuery.data) {
    return (
      <EmptyState
        icon={UserRound}
        title="No profile found"
        description="Your profile will appear here after your account is available."
        action={
          <Button variant="outline" onClick={() => void profileQuery.refetch()}>
            <RefreshCw className="h-4 w-4" />
            Refresh
          </Button>
        }
      />
    );
  }

  return (
    <>
      <PageHeader title="Profile" description="Complete your candidate profile for better interview preparation." />
      <div className="grid gap-5 xl:grid-cols-[360px_1fr]">
        <ProfileCompletionCard profile={profileQuery.data.candidateProfile} />
        <ProfileForm profile={profileQuery.data} />
      </div>
    </>
  );
}
