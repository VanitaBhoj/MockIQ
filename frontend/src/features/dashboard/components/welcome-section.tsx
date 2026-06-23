import { ArrowRight, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useAuth } from '@/providers/auth-provider';
import Link from 'next/link';

export function WelcomeSection() {
  const { user } = useAuth();

  return (
    <Card className="overflow-hidden border-indigo-100 bg-indigo-50/60 shadow-none">
      <CardContent className="flex flex-col gap-5 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-7">
        <div>
          <p className="flex items-center gap-2 text-sm font-semibold text-indigo-700"><Sparkles className="h-4 w-4" />Welcome back, {user?.fullName?.split(' ')[0] ?? 'Candidate'}</p>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-950">Ready for your next practice session?</h2>
          <p className="mt-2 text-sm leading-6 text-slate-600">Use your latest progress to choose the most useful next step.</p>
        </div>
        <Button asChild>
          <Link href="/interview/adaptive">Start interview<ArrowRight className="h-4 w-4" /></Link>
        </Button>
      </CardContent>
    </Card>
  );
}
