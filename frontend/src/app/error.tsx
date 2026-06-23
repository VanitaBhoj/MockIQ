'use client';

import { ErrorState } from '@/components/common/error-state';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="container flex min-h-screen items-center justify-center py-8">
      <ErrorState title="Application error" message={error.message} actionLabel="Try again" onAction={reset} className="w-full max-w-lg" />
    </main>
  );
}
