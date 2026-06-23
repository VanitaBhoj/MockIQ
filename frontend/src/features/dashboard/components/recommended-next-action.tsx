import Link from 'next/link';
import type { Route } from 'next';
import { ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { CandidateDashboard } from '@/features/dashboard/types/dashboard.types';

export function RecommendedNextAction({ dashboard }: { dashboard: CandidateDashboard }) {
  const totalPracticeTasks = dashboard.practice.pendingTasks + dashboard.practice.completedTasks;
  const action: {
    title: string;
    description: string;
    href: Route;
    label: string;
  } =
    dashboard.overview.totalInterviews === 0
      ? {
          title: 'Start your first interview session',
          description: 'Create a session to begin building real interview history.',
          href: '/interview/setup' as Route,
          label: 'Set up interview',
        }
      : dashboard.practice.pendingTasks > 0
        ? {
            title: 'Continue pending practice tasks',
            description: 'Work through assigned tasks to close preparation gaps.',
            href: '/practice-plan' as Route,
            label: 'Open practice plan',
          }
        : totalPracticeTasks === 0
          ? {
              title: 'Generate a practice plan after your next evaluation',
              description: 'Practice tasks appear when evaluation data is available.',
              href: '/interview/setup' as Route,
              label: 'Set up interview',
            }
          : {
              title: 'Review your latest report',
              description: 'Use feedback to choose the next preparation focus.',
              href: '/practice-plan' as Route,
              label: 'Continue',
            };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Recommended next action</CardTitle>
      </CardHeader>
      <CardContent className="grid gap-4">
        <div>
          <p className="text-base font-semibold">{action.title}</p>
          <p className="mt-2 text-sm text-muted-foreground">{action.description}</p>
        </div>
        <Button asChild>
          <Link href={action.href}>
            {action.label}
            <ArrowRight className="h-4 w-4" />
          </Link>
        </Button>
      </CardContent>
    </Card>
  );
}
