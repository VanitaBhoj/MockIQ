'use client';

import type { Route } from 'next';
import { ArrowRight, CheckCircle2, Download, RotateCcw, TrendingUp } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { LiveInterview } from '@/features/live-interview/types/live-interview.types';
import { downloadInterviewReport } from '@/features/live-interview/lib/download-interview-report';

export function FinalInterviewResult({ interview }: { interview: LiveInterview }) {
  const router = useRouter();
  const scored = interview.questions.filter((question) => question.finalScore !== null);
  const strengths = [...scored].sort((a, b) => (b.finalScore ?? 0) - (a.finalScore ?? 0)).slice(0, 3);
  const weakAreas = [...scored].sort((a, b) => (a.finalScore ?? 0) - (b.finalScore ?? 0)).slice(0, 3);

  return (
    <div className="mx-auto grid max-w-5xl gap-5">
      <Card className="overflow-hidden border-0 bg-gradient-to-br from-slate-900 to-indigo-950 text-white shadow-xl">
        <CardContent className="grid gap-6 p-7 sm:grid-cols-[1fr_auto] sm:items-center">
          <div><p className="text-sm font-semibold uppercase tracking-[0.18em] text-indigo-300">Interview complete</p><h1 className="mt-2 text-3xl font-bold">{interview.role} interview results</h1><p className="mt-2 text-sm text-slate-300">Performance across {scored.length} evaluated questions.</p></div>
          <div className="grid h-32 w-32 place-items-center rounded-full border-8 border-emerald-400/30 bg-white/10"><div className="text-center"><p className="text-4xl font-bold">{interview.finalScore}</p><p className="text-xs text-indigo-200">out of 100</p></div></div>
        </CardContent>
      </Card>

      <Card><CardHeader><CardTitle className="text-base">Question-wise scores</CardTitle></CardHeader><CardContent className="grid gap-2">{scored.map((question, index) => <div key={question.id} className="flex items-center gap-3 rounded-lg border p-3"><span className="grid h-8 w-8 place-items-center rounded-full bg-slate-100 text-xs font-semibold">{index + 1}</span><p className="min-w-0 flex-1 truncate text-sm text-slate-700">{question.question}</p><span className="font-bold text-slate-900">{question.finalScore}/100</span></div>)}</CardContent></Card>

      <div className="grid gap-5 md:grid-cols-2">
        <Card><CardHeader><CardTitle className="flex items-center gap-2 text-base"><TrendingUp className="h-5 w-5 text-emerald-600" />Strengths</CardTitle></CardHeader><CardContent className="grid gap-2">{strengths.map((question) => <p key={question.id} className="rounded-lg bg-emerald-50 p-3 text-sm text-emerald-900">{question.question} <strong>({question.finalScore}/100)</strong></p>)}</CardContent></Card>
        <Card><CardHeader><CardTitle className="flex items-center gap-2 text-base"><CheckCircle2 className="h-5 w-5 text-amber-600" />Weak areas</CardTitle></CardHeader><CardContent className="grid gap-2">{weakAreas.map((question) => <p key={question.id} className="rounded-lg bg-amber-50 p-3 text-sm text-amber-950">{question.question} <strong>({question.finalScore}/100)</strong></p>)}</CardContent></Card>
      </div>

      <Card><CardHeader><CardTitle className="text-base">General improvement tips</CardTitle></CardHeader><CardContent className="grid gap-3">{weakAreas.map((question, index) => <div key={question.id} className="flex gap-3 rounded-lg border p-3"><span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-amber-100 text-xs font-bold text-amber-800">{index + 1}</span><p className="text-sm leading-6 text-slate-700">{question.feedback}</p></div>)}</CardContent></Card>

      <div className="flex flex-col gap-3 sm:flex-row sm:justify-end"><Button variant="outline" onClick={() => downloadInterviewReport(interview)}><Download className="h-4 w-4" />Download report</Button><Button variant="outline" onClick={() => router.push('/adaptive' as Route)}><RotateCcw className="h-4 w-4" />Retake interview</Button><Button onClick={() => router.push('/dashboard' as Route)}>Go to dashboard<ArrowRight className="h-4 w-4" /></Button></div>
    </div>
  );
}

