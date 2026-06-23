import { PublicOnlyRoute } from '@/components/layout/public-only-route';
import Link from 'next/link';
import { BrainCircuit, Check } from 'lucide-react';

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <PublicOnlyRoute>
      <main className="min-h-screen bg-white">
        <div className="grid min-h-screen lg:grid-cols-[0.9fr_1.1fr]">
          <aside className="relative hidden overflow-hidden bg-slate-950 p-12 text-white lg:flex lg:flex-col">
            <div className="surface-grid absolute inset-0 opacity-10" />
            <Link href="/" className="relative flex items-center gap-2.5 text-lg font-bold"><span className="grid h-10 w-10 place-items-center rounded-xl bg-indigo-600"><BrainCircuit className="h-5 w-5" /></span>InterviewIQ</Link>
            <div className="relative my-auto max-w-lg"><p className="text-sm font-semibold text-indigo-300">Prepare with intention</p><h1 className="mt-4 text-4xl font-bold leading-tight tracking-tight">Your experience deserves more than generic interview practice.</h1><p className="mt-5 text-base leading-7 text-slate-400">Build a focused preparation loop around your resume, target role, and real performance.</p><div className="mt-8 grid gap-3 text-sm text-slate-300">{['Resume-grounded interview questions', 'Natural voice and text answering', 'Actionable feedback and practice plans'].map((item) => <span key={item} className="flex items-center gap-3"><span className="grid h-6 w-6 place-items-center rounded-full bg-indigo-500/20 text-indigo-300"><Check className="h-3.5 w-3.5" /></span>{item}</span>)}</div></div>
            <p className="relative text-xs text-slate-500">InterviewIQ — Placement preparation workspace</p>
          </aside>
          <section className="flex min-h-screen flex-col px-4 py-6 sm:px-8 lg:px-14"><Link href="/" className="flex items-center gap-2 font-bold lg:hidden"><span className="grid h-8 w-8 place-items-center rounded-lg bg-indigo-600 text-white"><BrainCircuit className="h-4 w-4" /></span>InterviewIQ</Link><div className="my-auto mx-auto w-full max-w-md py-10">{children}</div></section>
        </div>
      </main>
    </PublicOnlyRoute>
  );
}
