'use client';

import type { Route } from 'next';
import Link from 'next/link';
import { ArrowRight, History } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useInterviewHistoryQuery } from '@/features/live-interview/api/live-interview.queries';

export function InterviewHistoryCard({ admin = false }: { admin?: boolean }) {
  const query = useInterviewHistoryQuery();
  const interviews = query.data?.slice(0, admin ? 8 : 5) ?? [];
  return <Card><CardHeader><CardTitle className="flex items-center gap-2"><History className="h-5 w-5 text-indigo-600" />{admin ? 'Adaptive interview history' : 'Previous AI interviews'}</CardTitle></CardHeader><CardContent>{query.isLoading ? <p className="text-sm text-muted-foreground">Loading history…</p> : interviews.length === 0 ? <p className="text-sm text-muted-foreground">Completed adaptive interviews will appear here.</p> : <div className="grid gap-2">{interviews.map((item) => <div key={item.id} className="flex flex-col gap-3 rounded-xl border p-3 sm:flex-row sm:items-center"><div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold">{item.role} · {item.mode}</p><p className="mt-1 text-xs text-muted-foreground">{admin ? `${item.candidate.fullName} · ` : ''}{new Date(item.updatedAt).toLocaleDateString()} · {item.answeredQuestions}/{item.totalQuestions} answered</p></div><span className="text-sm font-bold tabular-nums">{item.status === 'COMPLETED' ? `${item.finalScore}/100` : 'In progress'}</span><Button asChild size="sm" variant="outline"><Link href={`/interview/live/${item.id}` as Route}>{item.status === 'COMPLETED' ? 'View report' : 'Continue'}<ArrowRight className="h-3.5 w-3.5" /></Link></Button></div>)}</div>}</CardContent></Card>;
}
