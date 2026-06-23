import type { Route } from 'next';
import { ArrowRight, BrainCircuit, LibraryBig } from 'lucide-react';
import Link from 'next/link';
import { PageHeader } from '@/components/layout/page-header';
import { Card, CardContent } from '@/components/ui/card';

const interviewTypes = [
  {
    title: 'Interview with Question Bank',
    description: 'Practice with a structured interview template and curated questions from the platform question bank.',
    detail: 'Choose a role, difficulty, language, and published interview template.',
    icon: LibraryBig,
    href: '/interview/question-bank',
  },
  {
    title: 'Adaptive AI Interview',
    description: 'Upload your resume and receive ten AI-generated questions grounded in your projects, skills, and experience.',
    detail: 'Answer with voice or text and receive feedback after every response.',
    icon: BrainCircuit,
    href: '/adaptive',
  },
] as const;

export function InterviewSetupPageContent() {
  return (
    <>
      <PageHeader title="Choose your interview" description="Select one interview experience. You will configure it on the next page." />
      <div className="grid gap-5 md:grid-cols-2">
        {interviewTypes.map(({ title, description, detail, icon: Icon, href }) => (
          <Link key={title} href={href as Route} prefetch={false} className="group rounded-2xl text-left focus-visible:ring-4 focus-visible:ring-primary/20">
            <Card className="h-full shadow-none transition duration-200 group-hover:-translate-y-1 group-hover:border-indigo-300 group-hover:shadow-lift">
              <CardContent className="flex h-full flex-col p-7 sm:p-8">
                <span className="grid h-12 w-12 place-items-center rounded-xl bg-indigo-50 text-indigo-600"><Icon className="h-6 w-6" /></span>
                <h2 className="mt-8 text-xl font-bold tracking-tight text-slate-950">{title}</h2>
                <p className="mt-3 text-sm leading-6 text-slate-600">{description}</p>
                <p className="mt-5 text-xs leading-5 text-slate-500">{detail}</p>
                <span className="mt-8 flex items-center gap-2 text-sm font-semibold text-indigo-600">Continue<ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" /></span>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </>
  );
}
