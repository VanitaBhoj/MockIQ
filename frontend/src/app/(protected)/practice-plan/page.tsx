import { Suspense } from 'react';
import { LoadingState } from '@/components/common/loading-state';
import { PracticePlanPageContent } from '@/features/practice-plan/components/practice-plan-page-content';

export default function PracticePlanPage() {
  return (
    <Suspense fallback={<LoadingState label="Loading practice plan" />}>
      <PracticePlanPageContent />
    </Suspense>
  );
}
