'use client';

import {
  ArrowRight,
  BrainCircuit,
  Clock3,
  LoaderCircle,
  Mic,
  MicOff,
  Play,
  Send,
  ShieldCheck,
} from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { EmptyState } from '@/components/common/empty-state';
import { ErrorState } from '@/components/common/error-state';
import { PageHeader } from '@/components/layout/page-header';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Textarea } from '@/components/ui/textarea';
import { useLiveInterviewQuery, useSubmitLiveAnswer } from '@/features/live-interview/api/live-interview.queries';
import { FinalInterviewResult } from '@/features/live-interview/components/final-interview-result';
import { QuestionFeedback } from '@/features/live-interview/components/question-feedback';
import { useQuestionTimer } from '@/features/live-interview/hooks/use-question-timer';
import { useWebSpeech } from '@/features/live-interview/hooks/use-web-speech';
import type { LiveQuestionDifficulty } from '@/features/live-interview/types/live-interview.types';
import { cn } from '@/lib/utils';
import { normalizeApiError } from '@/services/api-client';

const difficultyStyles: Record<LiveQuestionDifficulty, string> = {
  EASY: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  MEDIUM: 'border-amber-200 bg-amber-50 text-amber-700',
  HARD: 'border-red-200 bg-red-50 text-red-700',
};
const fallbackLimits: Record<LiveQuestionDifficulty, number> = { EASY: 60, MEDIUM: 90, HARD: 120 };

function formatTime(seconds: number) {
  return `${Math.floor(seconds / 60).toString().padStart(2, '0')}:${(seconds % 60).toString().padStart(2, '0')}`;
}

export function LiveInterviewPageContent({ interviewId }: { interviewId: string }) {
  const interviewQuery = useLiveInterviewQuery(interviewId);
  const submitMutation = useSubmitLiveAnswer(interviewId);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [answer, setAnswer] = useState('');
  const [validationError, setValidationError] = useState<string | null>(null);
  const [showResults, setShowResults] = useState(false);
  const initializedInterview = useRef<string | null>(null);
  const spokenQuestion = useRef<string | null>(null);

  const interview = interviewQuery.data;
  const firstUnansweredIndex = interview?.questions.findIndex((item) => !item.answer) ?? -1;
  const restoredIndex = firstUnansweredIndex >= 0 ? firstUnansweredIndex : Math.max((interview?.questions.length ?? 1) - 1, 0);
  const currentIndex = interview && initializedInterview.current !== interview.id ? restoredIndex : questionIndex;
  const question = interview?.questions[currentIndex];
  const submitted = Boolean(question?.answer);
  const timeLimit = question ? question.timeLimit || fallbackLimits[question.difficulty] : 0;
  const { remainingSeconds, expired } = useQuestionTimer(question?.id, timeLimit, Boolean(question && !submitted));

  const appendTranscript = useCallback((transcript: string) => {
    setAnswer((current) => `${current}${current.trim() ? ' ' : ''}${transcript}`);
    setValidationError(null);
  }, []);
  const speech = useWebSpeech(appendTranscript);

  useEffect(() => {
    if (!interview || initializedInterview.current === interview.id) return;
    initializedInterview.current = interview.id;
    setQuestionIndex(restoredIndex);
  }, [interview, restoredIndex]);

  useEffect(() => {
    setAnswer(question?.answer ?? '');
    setValidationError(null);
  }, [question?.answer, question?.id]);

  useEffect(() => {
    if (interview?.status === 'COMPLETED') setShowResults(true);
  }, [interview?.status]);

  useEffect(() => {
    if (!question || spokenQuestion.current === question.id) return;
    spokenQuestion.current = question.id;
    speech.speak(question.question);
  }, [question, speech.speak]);

  useEffect(() => {
    if (expired && speech.isListening) speech.stopListening();
  }, [expired, speech.isListening, speech.stopListening]);

  const submitAnswer = async () => {
    if (!question || submitted || submitMutation.isPending) return;
    const trimmedAnswer = answer.trim();
    if (!trimmedAnswer) {
      setValidationError('Answer is required.');
      return;
    }

    speech.stopListening();
    setValidationError(null);
    try {
      await submitMutation.mutateAsync({ questionId: question.id, answer: trimmedAnswer });
    } catch {
      // The mutation error is rendered next to the submit control.
    }
  };

  if (interviewQuery.isLoading) {
    return <div className="mx-auto max-w-6xl animate-pulse space-y-5"><div className="h-20 rounded-xl bg-slate-100" /><div className="h-[34rem] rounded-2xl bg-slate-100" /></div>;
  }

  if (interviewQuery.isError) {
    return <ErrorState title="Unable to load interview" message={normalizeApiError(interviewQuery.error).message} actionLabel="Retry" onAction={() => void interviewQuery.refetch()} />;
  }

  if (!interview || !interview.questions.length || !question) {
    return <EmptyState icon={BrainCircuit} title="No interview questions found" description="The backend did not return any questions for this interview." />;
  }

  if (showResults) return <FinalInterviewResult interview={interview} />;

  const completedCount = interview.questions.filter((item) => item.answer).length;
  const isLastQuestion = currentIndex === interview.questions.length - 1;
  const interviewComplete = interview.status === 'COMPLETED' || completedCount === interview.questions.length;
  const requestError = submitMutation.error ? normalizeApiError(submitMutation.error).message : null;

  const moveNext = () => {
    if (!submitted) return;
    const nextUnanswered = interview.questions.findIndex((item, index) => index > currentIndex && !item.answer);
    setQuestionIndex(nextUnanswered >= 0 ? nextUnanswered : Math.min(currentIndex + 1, interview.questions.length - 1));
  };

  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader
        title={`${interview.role} Live Interview`}
        description={`${interview.mode} mode Â· ${interview.experience} experience Â· Answers are evaluated and saved securely.`}
      />

      <div className="mb-5 rounded-2xl border bg-white p-4 shadow-sm">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <div><p className="text-sm font-semibold text-slate-900">Question {currentIndex + 1} of {interview.questions.length}</p><p className="text-xs text-slate-500">{completedCount} answers evaluated</p></div>
          <div className="flex items-center gap-2">
            <span className={cn('rounded-full border px-3 py-1 text-xs font-bold', difficultyStyles[question.difficulty])}>{question.difficulty}</span>
            <span className={cn('flex items-center gap-1.5 rounded-full border px-3 py-1 text-sm font-semibold tabular-nums', remainingSeconds <= 15 && !submitted ? 'border-red-200 bg-red-50 text-red-700' : 'bg-slate-50 text-slate-700')}><Clock3 className="h-4 w-4" />{submitted ? 'Submitted' : formatTime(remainingSeconds)}</span>
          </div>
        </div>
        <Progress value={(completedCount / interview.questions.length) * 100} className="h-2 bg-slate-100" />
      </div>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
        <Card className="border-0 bg-gradient-to-br from-slate-900 via-slate-900 to-indigo-950 text-white shadow-xl">
          <CardHeader>
            <div className="flex items-center justify-between gap-3"><span className="grid h-11 w-11 place-items-center rounded-xl bg-indigo-400/15 text-indigo-300"><BrainCircuit className="h-6 w-6" /></span><span className="flex items-center gap-1.5 text-xs text-indigo-200"><ShieldCheck className="h-4 w-4" />Resume-based question</span></div>
            <CardTitle className="pt-5 text-sm font-medium uppercase tracking-[0.18em] text-slate-400">AI interviewer asks</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="min-h-40 text-xl font-semibold leading-8 sm:text-2xl sm:leading-9">{question.question}</p>
            <Button type="button" variant="outline" onClick={() => speech.speak(question.question)} className="mt-7 border-white/20 bg-white/10 text-white hover:bg-white/20 hover:text-white"><Play className="h-4 w-4" />Play question</Button>
          </CardContent>
        </Card>

        <Card className="shadow-sm">
          <CardHeader><CardTitle className="text-base">Your answer</CardTitle></CardHeader>
          <CardContent className="grid gap-4">
            {!speech.recognitionSupported ? <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800">Voice input is not supported in this browser. Please type your answer.</p> : null}
            {speech.recognitionError ? <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{speech.recognitionError}</p> : null}
            <Textarea
              value={answer}
              onChange={(event) => { setAnswer(event.target.value); setValidationError(null); }}
              disabled={submitted || submitMutation.isPending}
              rows={9}
              placeholder="Type your answer"
              aria-label="Type your answer"
              className="min-h-52 resize-y text-sm leading-6"
            />
            {expired && !submitted ? <p className="text-sm text-amber-700">Time is up. Voice recording has stopped, but you can finish typing and submit your answer.</p> : null}
            {validationError ? <p className="text-sm font-medium text-red-600" role="alert">{validationError}</p> : null}
            {requestError ? <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700" role="alert">{requestError}</p> : null}
            <div className="flex flex-col gap-3 sm:flex-row">
              {speech.recognitionSupported ? <Button type="button" variant={speech.isListening ? 'destructive' : 'outline'} onClick={speech.isListening ? speech.stopListening : speech.startListening} disabled={submitted || expired || submitMutation.isPending} className="sm:flex-1">{speech.isListening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}{speech.isListening ? 'Stop recording' : 'Answer by voice'}</Button> : null}
              <Button type="button" onClick={() => void submitAnswer()} disabled={submitted || submitMutation.isPending} className="sm:flex-1">{submitMutation.isPending ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}{submitMutation.isPending ? 'Evaluating your answer...' : submitted ? 'Answer submitted' : 'Submit answer'}</Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {submitted ? <div className="mt-5"><QuestionFeedback question={question} /><div className="mt-4 flex justify-end">{interviewComplete ? <Button size="lg" onClick={() => setShowResults(true)}>Final result<ArrowRight className="h-4 w-4" /></Button> : <Button size="lg" onClick={moveNext}>Next question<ArrowRight className="h-4 w-4" /></Button>}</div></div> : null}
      {!submitted && isLastQuestion && interviewComplete ? <div className="mt-4 flex justify-end"><Button onClick={() => setShowResults(true)}>Final result</Button></div> : null}
    </div>
  );
}

