'use client';

import type { Route } from 'next';
import {
  BarChart3,
  BriefcaseBusiness,
  Check,
  FileText,
  LoaderCircle,
  Mic2,
  Sparkles,
  Upload,
  UserRound,
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { useAnalyzeResumeMutation, useAnalyzeResumeTextMutation } from '@/features/adaptive-interview/api/resume-analysis.queries';
import { extractResumePdfText } from '@/features/adaptive-interview/lib/extract-resume-pdf';
import { normalizeApiError } from '@/services/api-client';
import { useGenerateLiveInterview } from '@/features/live-interview/api/live-interview.queries';

const MAX_RESUME_BYTES = 5 * 1024 * 1024;
const allowedResumeExtensions = ['.pdf', '.doc', '.docx'];
const interviewTypes = [
  'Technical Interview',
  'Behavioral Interview',
  'Case Study Interview',
  'Mixed Interview',
];

const benefits = [
  { icon: UserRound, label: 'Resume-based role & experience' },
  { icon: Mic2, label: 'Smart voice interview' },
  { icon: BarChart3, label: 'Performance analytics' },
];

export function AdaptiveInterviewPageContent() {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const analysisMutation = useAnalyzeResumeMutation();
  const textAnalysisMutation = useAnalyzeResumeTextMutation();
  const generateInterview = useGenerateLiveInterview();
  const [file, setFile] = useState<File | null>(null);
  const [pastedResumeText, setPastedResumeText] = useState('');
  const [role, setRole] = useState('');
  const [experience, setExperience] = useState('');
  const [interviewType, setInterviewType] = useState('Technical Interview');
  const [progress, setProgress] = useState(0);
  const [localError, setLocalError] = useState<string | null>(null);
  const [isExtracting, setIsExtracting] = useState(false);

  const result = analysisMutation.data?.extractedResume ?? textAnalysisMutation.data;
  const analyzing = isExtracting || analysisMutation.isPending || textAnalysisMutation.isPending;
  const busy = analyzing || generateInterview.isPending;
  const requestError = analysisMutation.error ?? textAnalysisMutation.error ?? generateInterview.error;
  const error = localError ?? (requestError ? normalizeApiError(requestError).message : null);
  const detectedSkills = result ? Object.values(result.skills).flat() : [];
  const incompleteResume = Boolean(result && (result.projects.length === 0 || detectedSkills.length === 0));

  useEffect(() => {
    if (!result) return;
    setRole(result.role);
    setExperience(result.experience);
    const detectedInterviewType = analysisMutation.data?.extractedResume.interviewType;
    if (detectedInterviewType) setInterviewType(detectedInterviewType);
  }, [result]);

  const selectFile = (selectedFile: File) => {
    setLocalError(null);
    analysisMutation.reset();
    textAnalysisMutation.reset();

    const extension = selectedFile.name.toLowerCase().slice(selectedFile.name.lastIndexOf('.'));

    if (!allowedResumeExtensions.includes(extension)) {
      setFile(null);
      setLocalError('Choose a PDF, DOC, or DOCX resume.');
      return;
    }

    if (selectedFile.size > MAX_RESUME_BYTES) {
      setFile(null);
      setLocalError('Resume must be 5 MB or smaller.');
      return;
    }

    setFile(selectedFile);
    setPastedResumeText('');
    setProgress(0);
    setRole('');
    setExperience('');
  };

  const analyzeResume = async () => {
    if ((!file && pastedResumeText.trim().length < 50) || busy) return;
    setLocalError(null);
    setProgress(5);

    try {
      if (!file) {
        await textAnalysisMutation.mutateAsync(pastedResumeText);
        setProgress(100);
        return;
      }

      setIsExtracting(true);
      const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
      let resumeText: string | undefined;

      if (isPdf) {
        const extracted = await extractResumePdfText(file, (current, total) => {
          setProgress(Math.round((current / total) * 55));
        });

        if (extracted.text.length < 50) {
          throw new Error('This PDF has too little selectable text. Scanned resumes need OCR support.');
        }

        resumeText = extracted.text;
      } else {
        // DOC and DOCX extraction is handled by the backend with Mammoth.
        setProgress(55);
      }

      setIsExtracting(false);
      setProgress(65);
      await analysisMutation.mutateAsync({ file, resumeText });
      setProgress(100);
    } catch (caughtError) {
      setLocalError(normalizeApiError(caughtError).message);
      setProgress(0);
      setIsExtracting(false);
    }
  };

  const startInterview = async () => {
    if (!result || incompleteResume || generateInterview.isPending) return;
    setLocalError(null);

    try {
      const generated = await generateInterview.mutateAsync({
        role: role.trim(),
        experience: experience.trim(),
        mode: /\b(hr|behavioral)\b/i.test(interviewType) ? 'HR' : 'TECH',
        resumeText: result.cleanResumeText,
      });
      router.replace(`/interview/live/${generated.interviewId}` as Route);
    } catch (caughtError) {
      setLocalError(normalizeApiError(caughtError).message);
    }
  };

  return (
    <div className="mx-auto flex min-h-[calc(100vh-7rem)] max-w-6xl items-center justify-center py-4">
      <div className="grid w-full overflow-hidden rounded-3xl border bg-white shadow-[0_22px_65px_-28px_rgba(15,23,42,0.35)] lg:grid-cols-[0.92fr_1.08fr]">
        <section className="relative overflow-hidden bg-gradient-to-br from-indigo-50 via-indigo-50 to-indigo-100/80 px-7 py-10 sm:px-11 lg:px-14 lg:py-16">
          <div className="absolute -left-24 -top-24 h-64 w-64 rounded-full bg-white/45 blur-2xl" />
          <div className="relative flex h-full min-h-[34rem] flex-col justify-center">
            <span className="mb-6 grid h-12 w-12 place-items-center rounded-2xl bg-indigo-600 text-white shadow-lg shadow-indigo-600/20">
              <Sparkles className="h-6 w-6" />
            </span>
            <h1 className="max-w-md text-4xl font-bold leading-[1.08] tracking-tight text-slate-900 sm:text-5xl">
              Start your AI interview
            </h1>
            <p className="mt-5 max-w-md text-sm leading-6 text-slate-600 sm:text-base">
              Practice real interview scenarios powered by AI. Improve communication, technical skills, and confidence.
            </p>

            <div className="mt-10 grid max-w-md gap-3">
              {benefits.map(({ icon: Icon, label }, index) => (
                <div key={label} className="flex items-center gap-3 rounded-xl border border-white/80 bg-white/90 px-4 py-3.5 text-sm font-medium text-slate-700 shadow-sm">
                  <span className="grid h-8 w-8 place-items-center rounded-lg bg-indigo-50 text-indigo-600">
                    {result && index === 0 ? <Check className="h-4 w-4" /> : <Icon className="h-4 w-4" />}
                  </span>
                  {label}
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="flex items-center px-6 py-10 sm:px-10 lg:px-14 lg:py-16">
          <div className="mx-auto w-full max-w-lg">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.18em] text-indigo-600">Personalized practice</p>
              <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">Interview setup</h2>
              <p className="mt-2 text-sm text-slate-500">Upload your resume and we will fill in the details for you.</p>
            </div>

            <div className="mt-8 grid gap-4">
              <label className="relative block">
                <UserRound className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  value={role}
                  onChange={(event) => setRole(event.target.value)}
                  placeholder="Role detected from resume"
                  aria-label="Role"
                  className="h-12 w-full rounded-xl border border-slate-200 bg-white pl-11 pr-4 text-sm text-slate-800 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"
                />
              </label>

              <label className="relative block">
                <BriefcaseBusiness className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  value={experience}
                  onChange={(event) => setExperience(event.target.value)}
                  placeholder="Experience (e.g. 2 years)"
                  aria-label="Experience"
                  className="h-12 w-full rounded-xl border border-slate-200 bg-white pl-11 pr-4 text-sm text-slate-800 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"
                />
              </label>

              <select
                value={interviewType}
                onChange={(event) => setInterviewType(event.target.value)}
                aria-label="Interview type"
                className="h-12 w-full rounded-xl border border-slate-200 bg-white px-4 text-sm text-slate-800 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"
              >
                {!interviewTypes.includes(interviewType) && interviewType ? <option>{interviewType}</option> : null}
                {interviewTypes.map((type) => <option key={type}>{type}</option>)}
              </select>
            </div>

            <input
              ref={inputRef}
              className="sr-only"
              type="file"
              accept="application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,.pdf,.doc,.docx"
              onChange={(event) => {
                const selected = event.target.files?.[0];
                if (selected) selectFile(selected);
              }}
            />

            <button
              type="button"
              disabled={busy}
              onClick={() => inputRef.current?.click()}
              onDragOver={(event) => event.preventDefault()}
              onDrop={(event) => {
                event.preventDefault();
                const selected = event.dataTransfer.files[0];
                if (selected && !busy) selectFile(selected);
              }}
              className="mt-5 flex min-h-36 w-full items-center justify-center rounded-xl border-2 border-dashed border-indigo-400 bg-indigo-50/60 p-5 text-center transition hover:border-indigo-500 hover:bg-indigo-50 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <span>
                <span className="mx-auto grid h-11 w-11 place-items-center rounded-full bg-indigo-600 text-white">
                  {result ? <Check className="h-5 w-5" /> : <Upload className="h-5 w-5" />}
                </span>
                <span className="mt-3 block max-w-xs truncate text-sm font-medium text-slate-700">
                  {file ? file.name : 'Drop your resume here'}
                </span>
                <span className="mt-1 block text-xs text-slate-500">
                  {file ? `${(file.size / 1024 / 1024).toFixed(2)} MB` : 'PDF, DOC, or DOCX (max. 5 MB)'}
                </span>
              </span>
            </button>

            <div className="my-4 flex items-center gap-3 text-xs font-medium uppercase tracking-wider text-slate-400">
              <span className="h-px flex-1 bg-slate-200" />or paste resume text<span className="h-px flex-1 bg-slate-200" />
            </div>
            <textarea
              value={pastedResumeText}
              onChange={(event) => {
                setPastedResumeText(event.target.value);
                setFile(null);
                setProgress(0);
                analysisMutation.reset();
                textAnalysisMutation.reset();
                if (inputRef.current) inputRef.current.value = '';
              }}
              disabled={busy}
              rows={4}
              placeholder="Paste your complete resume text here..."
              className="w-full resize-y rounded-xl border border-slate-200 bg-white p-3 text-sm leading-6 text-slate-700 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 disabled:opacity-60"
            />

            {busy || progress > 0 ? (
              <div className="mt-3">
                <div className="mb-1.5 flex justify-between text-xs text-slate-500">
                  <span>{generateInterview.isPending ? 'Generating your 10 interview questions...' : busy ? (isExtracting ? 'Reading your resume...' : 'Finding your best interview setup...') : 'Resume analyzed'}</span>
                  <span>{progress}%</span>
                </div>
                <div className="h-1.5 overflow-hidden rounded-full bg-slate-100">
                  <div className="h-full rounded-full bg-indigo-500 transition-all" style={{ width: `${progress}%` }} />
                </div>
              </div>
            ) : null}

            {error ? <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p> : null}

            {incompleteResume ? (
              <p className="mt-3 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800">
                Please upload a resume with projects and technical skills so the AI can personalize your interview.
              </p>
            ) : null}

            {result ? (
              <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Projects found in resume</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {result.projects.length ? result.projects.map((project) => (
                      <span key={project.name} className="rounded-full bg-white px-3 py-1 text-xs font-medium text-slate-700 shadow-sm ring-1 ring-slate-200">
                        {project.name}
                      </span>
                    )) : <span className="text-xs text-slate-500">No explicitly named projects found.</span>}
                  </div>
                </div>
                <div className="mt-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Skills found in resume</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {detectedSkills.length ? detectedSkills.map((skill) => (
                      <span key={skill} className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-700 ring-1 ring-indigo-200">
                        {skill}
                      </span>
                    )) : <span className="text-xs text-slate-500">No explicit skills found.</span>}
                  </div>
                </div>
                <div className="mt-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Cleaned resume text</p>
                  <p className="mt-2 max-h-28 overflow-y-auto rounded-lg bg-white p-3 text-xs leading-5 text-slate-600 ring-1 ring-slate-200">
                    {result.cleanResumeText}
                  </p>
                </div>
              </div>
            ) : null}

            <div className="mt-5 grid gap-3">
              <Button
                type="button"
                onClick={() => void analyzeResume()}
                disabled={(!file && pastedResumeText.trim().length < 50) || busy}
                className="h-12 w-full rounded-xl bg-slate-900 text-white hover:bg-slate-800"
              >
                {analyzing ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <FileText className="h-4 w-4" />}
                {analyzing ? 'Analyzing resume' : result ? 'Analyze again' : 'Analyze resume'}
              </Button>

              <Button
                type="button"
                onClick={() => void startInterview()}
                disabled={!result || incompleteResume || !role.trim() || !experience.trim()}
                className="h-12 w-full rounded-xl bg-indigo-600 text-white hover:bg-indigo-700"
              >
                {generateInterview.isPending ? <LoaderCircle className="h-4 w-4 animate-spin" /> : null}
                {generateInterview.isPending ? 'Generating interview' : 'Start interview'}
              </Button>
            </div>

            <p className="mt-4 text-center text-xs text-slate-400">Your resume is processed securely and used only to personalize your interview.</p>
          </div>
        </section>
      </div>
    </div>
  );
}

