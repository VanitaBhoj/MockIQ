import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { PageHeader } from '@/components/layout/page-header';
import { Button } from '@/components/ui/button';
import { InterviewHistoryCard } from '@/features/live-interview/components/interview-history-card';

export default function ReportsPage() {
  return <><PageHeader title="Interview reports" description="Review previous adaptive interviews and reopen complete question-level feedback." actions={<Button asChild variant="outline"><Link href="/reports/latest">Latest question-bank report<ArrowRight className="h-4 w-4" /></Link></Button>} /><InterviewHistoryCard /></>;
}
