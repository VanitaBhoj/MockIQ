import { Suspense } from 'react';
import { LoadingState } from '@/components/common/loading-state';
import { ResetPasswordForm } from '@/features/auth/components/reset-password-form';

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<LoadingState label="Loading reset form" />}>
      <ResetPasswordForm />
    </Suspense>
  );
}
