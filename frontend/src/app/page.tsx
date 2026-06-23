import Link from 'next/link';
import {
  ArrowRight,
  BarChart3,
  BrainCircuit,
  BriefcaseBusiness,
  Check,
  ChevronRight,
  ClipboardCheck,
  FileText,
  MessageSquareText,
  Mic2,
  ShieldCheck,
  Sparkles,
  Target,
  UserRound,
} from 'lucide-react';
import { Button } from '@/components/ui/button';

const features = [
  { icon: FileText, title: 'Resume-grounded questions', description: 'Every interview starts from your experience, projects, skills, and target role—not a generic question list.' },
  { icon: Mic2, title: 'Natural voice practice', description: 'Hear each question, answer by voice or text, and edit your transcript before submitting.' },
  { icon: BarChart3, title: 'Actionable feedback', description: 'Review question-level correctness, communication, confidence, and focused improvement guidance.' },
  { icon: Target, title: 'Personal practice plans', description: 'Turn evaluated weaknesses into a structured, trackable preparation plan.' },
  { icon: BriefcaseBusiness, title: 'Built for placement teams', description: 'Give coaches and placement teams a reliable view of interview readiness and content quality.' },
  { icon: ShieldCheck, title: 'Private by design', description: 'Protected workspaces and authenticated interview sessions keep preparation data scoped to the right user.' },
];

const faqs = [
  ['How are interview questions created?', 'Questions are generated from the resume context, target role, experience level, selected mode, projects, and skills supplied during setup.'],
  ['Can I answer without a microphone?', 'Yes. Every question includes a full text-answer workflow, and voice transcripts remain editable before submission.'],
  ['Does InterviewIQ provide feedback after each answer?', 'Yes. Submitted answers are evaluated by the backend and return question-level scores and written feedback.'],
  ['Is this useful for placement teams as well as candidates?', 'Yes. Candidate, coach, placement, and content-administration workflows are separated by role and permissions.'],
];

export default function HomePage() {
  return (
    <main className="min-h-screen overflow-hidden bg-white text-slate-950">
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/85 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center px-4 sm:px-6 lg:px-8">
          <Link href="/" className="flex items-center gap-2.5 font-bold tracking-tight">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-indigo-600 text-white shadow-sm"><BrainCircuit className="h-5 w-5" /></span>
            InterviewIQ
          </Link>
          <nav className="ml-auto hidden items-center gap-7 text-sm font-medium text-slate-600 md:flex" aria-label="Main navigation">
            <Link href="#how-it-works" className="hover:text-slate-950">How it works</Link>
            <Link href="#features" className="hover:text-slate-950">Features</Link>
            <Link href="#roles" className="hover:text-slate-950">For teams</Link>
            <Link href="#faq" className="hover:text-slate-950">FAQ</Link>
          </nav>
          <div className="ml-auto flex items-center gap-2 md:ml-8">
            <Button variant="ghost" asChild className="hidden sm:inline-flex"><Link href="/login">Sign in</Link></Button>
            <Button asChild><Link href="/register">Start practicing<ArrowRight className="h-4 w-4" /></Link></Button>
          </div>
        </div>
      </header>

      <section className="relative border-b border-slate-200/80 bg-slate-50/60">
        <div className="surface-grid absolute inset-0 opacity-40 [mask-image:linear-gradient(to_bottom,black,transparent)]" />
        <div className="relative mx-auto grid max-w-7xl gap-14 px-4 py-20 sm:px-6 sm:py-28 lg:grid-cols-[1fr_0.95fr] lg:items-center lg:px-8 lg:py-32">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700"><Sparkles className="h-3.5 w-3.5" />AI interview preparation, grounded in your resume</div>
            <h1 className="mt-7 text-5xl font-bold leading-[1.04] tracking-[-0.045em] text-slate-950 sm:text-6xl lg:text-7xl">Practice the interview you’re actually preparing for.</h1>
            <p className="mt-7 max-w-2xl text-lg leading-8 text-slate-600 sm:text-xl">InterviewIQ turns your real experience into focused mock interviews, immediate feedback, and a clear plan for getting better.</p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Button size="lg" asChild><Link href="/register">Create your free workspace<ArrowRight className="h-4 w-4" /></Link></Button>
              <Button size="lg" variant="outline" asChild><Link href="#how-it-works">See how it works</Link></Button>
            </div>
            <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-slate-600">
              {['Resume-based', 'Voice or text', 'Question-level feedback'].map((item) => <span key={item} className="flex items-center gap-2"><Check className="h-4 w-4 text-emerald-600" />{item}</span>)}
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-xl">
            <div className="absolute -inset-8 rounded-[2rem] bg-indigo-100/60 blur-3xl" />
            <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-lift">
              <div className="flex h-12 items-center gap-2 border-b bg-slate-50/80 px-4"><span className="h-2.5 w-2.5 rounded-full bg-slate-300" /><span className="h-2.5 w-2.5 rounded-full bg-slate-300" /><span className="h-2.5 w-2.5 rounded-full bg-slate-300" /><span className="ml-3 text-xs font-medium text-slate-500">Live interview</span></div>
              <div className="grid gap-5 p-5 sm:p-7">
                <div className="flex items-center justify-between"><div><p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">Product interview</p><p className="mt-1 text-sm font-semibold">Question 4 of 10</p></div><span className="rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700">01:12</span></div>
                <div className="h-1.5 overflow-hidden rounded-full bg-slate-100"><div className="h-full w-2/5 rounded-full bg-indigo-600" /></div>
                <div className="rounded-2xl bg-slate-950 p-6 text-white"><MessageSquareText className="h-5 w-5 text-indigo-300" /><p className="mt-8 text-lg font-semibold leading-7">Tell me about a project where you made a difficult technical trade-off.</p><span className="mt-6 inline-flex items-center gap-2 text-xs font-medium text-slate-300"><Mic2 className="h-4 w-4" />Play question</span></div>
                <div className="rounded-xl border border-slate-200 p-4"><p className="text-xs font-semibold text-slate-500">Your answer</p><div className="mt-3 h-16 rounded-lg bg-slate-50 p-3 text-xs leading-5 text-slate-500">I started by clarifying the user impact and the engineering constraints…</div><div className="mt-3 flex justify-end"><span className="rounded-lg bg-indigo-600 px-3 py-2 text-xs font-semibold text-white">Submit answer</span></div></div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="how-it-works" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28 lg:px-8">
        <div className="max-w-2xl"><p className="text-sm font-semibold text-indigo-600">A focused workflow</p><h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">From resume to readiness, without the guesswork.</h2><p className="mt-4 text-base leading-7 text-slate-600">One continuous preparation loop keeps practice specific and improvement measurable.</p></div>
        <div className="mt-12 grid gap-4 md:grid-cols-3">
          {[['01', 'Add your context', 'Upload your resume and confirm the role, experience, and interview mode you are targeting.'], ['02', 'Practice naturally', 'Work through ten tailored questions one at a time using voice or text.'], ['03', 'Improve with evidence', 'Use question-level feedback and your practice roadmap to focus the next session.']].map(([number, title, description]) => <div key={number} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-soft"><span className="text-sm font-bold text-indigo-600">{number}</span><h3 className="mt-8 text-lg font-semibold">{title}</h3><p className="mt-2 text-sm leading-6 text-slate-600">{description}</p></div>)}
        </div>
      </section>

      <section id="features" className="border-y border-slate-200 bg-slate-50/70">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28 lg:px-8">
          <div className="max-w-2xl"><p className="text-sm font-semibold text-indigo-600">Everything in one workspace</p><h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">Serious preparation deserves serious tooling.</h2></div>
          <div className="mt-12 grid gap-x-10 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">{features.map(({ icon: Icon, title, description }) => <div key={title}><span className="grid h-11 w-11 place-items-center rounded-xl border border-indigo-100 bg-indigo-50 text-indigo-600"><Icon className="h-5 w-5" /></span><h3 className="mt-5 font-semibold">{title}</h3><p className="mt-2 text-sm leading-6 text-slate-600">{description}</p></div>)}</div>
        </div>
      </section>

      <section id="roles" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:items-start">
          <div><p className="text-sm font-semibold text-indigo-600">One ecosystem, clear responsibilities</p><h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">Designed around the whole placement journey.</h2><p className="mt-4 text-base leading-7 text-slate-600">Each role sees the work and insights relevant to them, backed by protected routes and permission-aware actions.</p></div>
          <div className="grid gap-3">{[[UserRound, 'Candidates', 'Practice interviews, review feedback, manage their profile, and complete improvement tasks.'], [BrainCircuit, 'Coaches', 'Monitor preparation activity and guide candidates using operational insight.'], [BriefcaseBusiness, 'Placement teams', 'Understand platform engagement and keep preparation programs aligned.'], [ClipboardCheck, 'Content administrators', 'Manage the question bank, placement content, and platform quality.']].map(([Icon, title, description]) => { const RoleIcon = Icon as typeof UserRound; return <div key={String(title)} className="flex gap-4 rounded-2xl border border-slate-200 p-5"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-slate-100 text-slate-700"><RoleIcon className="h-5 w-5" /></span><div><h3 className="font-semibold">{String(title)}</h3><p className="mt-1 text-sm leading-6 text-slate-600">{String(description)}</p></div></div>; })}</div>
        </div>
      </section>

      <section className="border-y border-slate-200 bg-slate-950 text-white">
        <div className="mx-auto max-w-7xl px-4 py-20 text-center sm:px-6 lg:px-8"><p className="text-sm font-semibold text-indigo-300">Candidate stories</p><h2 className="mt-3 text-3xl font-bold tracking-tight">Built for the moments before the real interview.</h2><p className="mx-auto mt-4 max-w-2xl text-base leading-7 text-slate-400">Verified candidate testimonials will appear here as the InterviewIQ community grows. We won’t invent success stories to fill the space.</p></div>
      </section>

      <section id="faq" className="mx-auto max-w-4xl px-4 py-20 sm:px-6 sm:py-28 lg:px-8"><div className="text-center"><p className="text-sm font-semibold text-indigo-600">FAQ</p><h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">Questions, answered clearly.</h2></div><div className="mt-12 divide-y divide-slate-200 border-y border-slate-200">{faqs.map(([question, answer]) => <details key={question} className="group py-5"><summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold">{question}<ChevronRight className="h-5 w-5 shrink-0 text-slate-400 transition-transform group-open:rotate-90" /></summary><p className="mt-3 max-w-3xl pr-10 text-sm leading-6 text-slate-600">{answer}</p></details>)}</div></section>

      <section className="px-4 pb-20 sm:px-6 sm:pb-28 lg:px-8"><div className="mx-auto max-w-6xl overflow-hidden rounded-3xl bg-indigo-600 px-6 py-12 text-center text-white shadow-lift sm:px-12 sm:py-16"><h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Make your next interview feel familiar.</h2><p className="mx-auto mt-4 max-w-2xl text-indigo-100">Build a preparation workspace around your actual experience and start practicing with purpose.</p><Button size="lg" variant="outline" asChild className="mt-8 border-white bg-white text-indigo-700 hover:bg-indigo-50"><Link href="/register">Start practicing<ArrowRight className="h-4 w-4" /></Link></Button></div></section>

      <footer className="border-t border-slate-200 bg-slate-50"><div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-10 sm:px-6 md:flex-row md:items-center lg:px-8"><Link href="/" className="flex items-center gap-2 font-bold"><span className="grid h-8 w-8 place-items-center rounded-lg bg-indigo-600 text-white"><BrainCircuit className="h-4 w-4" /></span>InterviewIQ</Link><p className="text-sm text-slate-500 md:ml-auto">AI-powered placement preparation, designed for focused progress.</p><div className="flex gap-5 text-sm font-medium text-slate-600"><Link href="/login">Sign in</Link><Link href="#faq">FAQ</Link></div></div></footer>
    </main>
  );
}
