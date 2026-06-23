import Link from 'next/link';
import { SearchX } from 'lucide-react';
import { EmptyState } from '@/components/common/empty-state';
import { Button } from '@/components/ui/button';

export default function NotFound() {
  return (
    <main className="container flex min-h-screen items-center justify-center py-8">
      <div className="w-full max-w-lg">
        <EmptyState
          icon={SearchX}
          title="Page not found"
          description="The page you requested is unavailable."
          action={
            <Button asChild>
              <Link href="/dashboard">Go to dashboard</Link>
            </Button>
          }
        />
      </div>
    </main>
  );
}
