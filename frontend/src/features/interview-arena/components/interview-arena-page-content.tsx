'use client';

import type { Route } from 'next';
import { CheckCircle2, DoorOpen, Focus, Hourglass, Maximize2, MessagesSquare, Minimize2, Play, RefreshCw, StepForward } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useRef, useState } from 'react';
import { EmptyState } from '@/components/common/empty-state';
import { ErrorState } from '@/components/common/error-state';
import { showToast } from '@/components/feedback/toast';
import { PageHeader } from '@/components/layout/page-header';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { AnswerEditor } from '@/features/interview-arena/components/answer-editor';
import { ArenaSkeleton } from '@/features/interview-arena/components/arena-skeleton';
import { ExitConfirmation } from '@/features/interview-arena/components/exit-confirmation';
import { ProgressTracker } from '@/features/interview-arena/components/progress-tracker';
import { QuestionPanel } from '@/features/interview-arena/components/question-panel';
import { SessionTimer } from '@/features/interview-arena/components/session-timer';
import {
  useCurrentQuestionQuery,
  useInterviewArenaMutations,
  useSessionProgressQuery,
  useSessionResponsesQuery,
} from '@/features/interview-arena/api/interview-arena.queries';
import { useSessionCountdown } from '@/features/interview-arena/hooks/use-session-countdown';
import type { CandidateResponse, CurrentQuestionResponse } from '@/features/interview-arena/types/interview-arena.types';
import { normalizeApiError } from '@/services/api-client';
import { cn } from '@/lib/utils';

const getResponseForQuestion = (responses: CandidateResponse[] | undefined, questionId: string | undefined) =>
  responses?.find((response) => response.questionId === questionId) ?? null;

export function InterviewArenaPageContent({ sessionId }: { sessionId: string }) {
  const router = useRouter();
  const [answer, setAnswer] = useState('');
  const [exitOpen, setExitOpen] = useState(false);
  const [focusMode, setFocusMode] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [lastStartedData, setLastStartedData] = useState<CurrentQuestionResponse | null>(null);
  const arenaRef = useRef<HTMLDivElement>(null);

  const progressQuery = useSessionProgressQuery(sessionId);
  const sessionProgress = progressQuery.data;
  const shouldFetchCurrent = sessionProgress?.status === 'IN_PROGRESS';
  const currentQuestionQuery = useCurrentQuestionQuery(sessionId, shouldFetchCurrent);
  const responsesQuery = useSessionResponsesQuery(sessionId, Boolean(sessionProgress));
  const mutations = useInterviewArenaMutations(sessionId);

  const activeData = currentQuestionQuery.data ?? lastStartedData;
  const session = activeData?.session ?? sessionProgress ?? null;
  const question = activeData?.question ?? null;
  const { remainingSeconds, lowTime, expired } = useSessionCountdown(session);

  const currentResponse = useMemo(
    () => getResponseForQuestion(responsesQuery.data, question?.id),
    [question?.id, responsesQuery.data],
  );
  const submitted = currentResponse?.status === 'SUBMITTED';
  const busy =
    mutations.startSession.isPending ||
    mutations.createResponse.isPending ||
    mutations.updateResponse.isPending ||
    mutations.moveNext.isPending ||
    mutations.completeSession.isPending;

  useEffect(() => {
    setAnswer(currentResponse?.answerText ?? '');
  }, [currentResponse?.answerText, question?.id]);

  useEffect(() => {
    if (!expired) {
      return;
    }

    void progressQuery.refetch();
    void currentQuestionQuery.refetch();
  }, [currentQuestionQuery, expired, progressQuery]);

  useEffect(() => {
    const onFullscreenChange = () => setFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', onFullscreenChange);
  }, []);

  const toggleFullscreen = async () => {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await arenaRef.current?.requestFullscreen();
  };

  const elapsedSeconds = () => {
    if (!session?.startedAt) {
      return undefined;
    }

    if (remainingSeconds !== null && session.duration > 0) {
      return Math.max(session.duration * 60 - remainingSeconds, 0);
    }

    return Math.max(Math.floor((Date.now() - new Date(session.startedAt).getTime()) / 1000), 0);
  };

  const saveResponse = async (status: 'DRAFT' | 'SUBMITTED') => {
    if (!question || !answer.trim()) {
      showToast.error('Enter an answer before saving.');
      return;
    }

    try {
      if (currentResponse) {
        await mutations.updateResponse.mutateAsync({
          responseId: currentResponse.id,
          payload: {
            answerText: answer,
            status,
            timeTakenSeconds: elapsedSeconds(),
          },
        });
      } else {
        await mutations.createResponse.mutateAsync({
          questionId: question.id,
          answerText: answer,
          status,
          timeTakenSeconds: elapsedSeconds(),
        });
      }

      showToast.success(status === 'SUBMITTED' ? 'Answer submitted.' : 'Draft saved.');
    } catch (error) {
      showToast.error(normalizeApiError(error).message);
    }
  };

  const startSession = async () => {
    try {
      const result = await mutations.startSession.mutateAsync();
      setLastStartedData(result);
      showToast.success('Interview started.');
    } catch (error) {
      showToast.error(normalizeApiError(error).message);
    }
  };

  const moveNext = async () => {
    if (!currentResponse || currentResponse.status !== 'SUBMITTED') {
      showToast.error('Submit the current answer before moving to the next question.');
      return;
    }

    try {
      const result = await mutations.moveNext.mutateAsync();
      setLastStartedData(result);
      showToast.success(result.question ? 'Moved to next question.' : 'Interview completed.');
    } catch (error) {
      showToast.error(normalizeApiError(error).message);
    }
  };

  const completeSession = async () => {
    try {
      await mutations.completeSession.mutateAsync();
      showToast.success('Interview completed.');
      await progressQuery.refetch();
    } catch (error) {
      showToast.error(normalizeApiError(error).message);
    }
  };

  if (progressQuery.isLoading) {
    return (
      <>
        <PageHeader title="Interview Arena" description="Loading session state from the backend." />
        <ArenaSkeleton />
      </>
    );
  }

  if (progressQuery.isError) {
    return (
      <>
        <PageHeader title="Interview Arena" />
        <ErrorState
          title="Unable to load interview session"
          message={normalizeApiError(progressQuery.error).message}
          actionLabel="Retry"
          onAction={() => void progressQuery.refetch()}
        />
      </>
    );
  }

  if (!sessionProgress) {
    return (
      <>
        <PageHeader title="Interview Arena" />
        <EmptyState icon={MessagesSquare} title="No session found" description="This interview session could not be loaded." />
      </>
    );
  }

  if (sessionProgress.status === 'PENDING') {
    return (
      <>
        <PageHeader title="Interview Arena" description="Start the session when you are ready. The timer begins only after start." />
        <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_20rem]">
          <EmptyState
            icon={Hourglass}
            title="Session is ready"
            description={`${sessionProgress.totalQuestions} backend questions are assigned. Duration is ${sessionProgress.duration} minutes.`}
            action={
              <Button onClick={startSession} disabled={mutations.startSession.isPending}>
                <Play className="h-4 w-4" />
                {mutations.startSession.isPending ? 'Starting' : 'Start interview'}
              </Button>
            }
          />
          <SessionTimer remainingSeconds={null} lowTime={false} started={false} />
        </div>
      </>
    );
  }

  if (sessionProgress.status === 'COMPLETED') {
    return (
      <>
        <PageHeader title="Interview Arena" description="This interview session is complete." />
        <EmptyState
          icon={CheckCircle2}
          title="Interview completed"
          description={`${sessionProgress.answeredQuestions} of ${sessionProgress.totalQuestions} answers were submitted.`}
          action={
            <Button onClick={() => router.push(`/reports/${sessionId}` as Route)}>
              View report
            </Button>
          }
        />
      </>
    );
  }

  if (sessionProgress.status === 'CANCELLED') {
    return (
      <>
        <PageHeader title="Interview Arena" />
        <EmptyState icon={DoorOpen} title="Session cancelled" description="This interview session is no longer active." />
      </>
    );
  }

  if (currentQuestionQuery.isLoading || responsesQuery.isLoading || !session) {
    return (
      <>
        <PageHeader title="Interview Arena" description="Loading current question and saved responses." />
        <ArenaSkeleton />
      </>
    );
  }

  if (currentQuestionQuery.isError) {
    const error = normalizeApiError(currentQuestionQuery.error);
    const expiredSession = error.code === 'SESSION_NOT_ACTIVE';

    return (
      <>
        <PageHeader title="Interview Arena" />
        <ErrorState
          title={expiredSession ? 'Session is no longer active' : 'Unable to load current question'}
          message={error.message}
          actionLabel="Refresh progress"
          onAction={() => void progressQuery.refetch()}
        />
      </>
    );
  }

  if (!question) {
    return (
      <>
        <PageHeader title="Interview Arena" />
        <EmptyState
          icon={MessagesSquare}
          title="No current question"
          description="The backend did not return an active question for this session."
          action={
            <Button variant="outline" onClick={() => void currentQuestionQuery.refetch()}>
              <RefreshCw className="h-4 w-4" />
              Refresh
            </Button>
          }
        />
      </>
    );
  }

  return (
    <div ref={arenaRef} className={cn(focusMode && 'fixed inset-0 z-[60] overflow-y-auto bg-background p-4 sm:p-8')}>
      <PageHeader
        title="Interview Arena"
        description={`Session ${sessionId}`}
        actions={
          <>
            <Button variant="outline" onClick={() => setFocusMode((value) => !value)}>
              <Focus className="h-4 w-4" />
              {focusMode ? 'Exit focus' : 'Focus mode'}
            </Button>
            <Button variant="outline" onClick={() => void toggleFullscreen()} aria-label={fullscreen ? 'Exit full screen' : 'Enter full screen'}>
              {fullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
              <span className="hidden sm:inline">{fullscreen ? 'Exit full screen' : 'Full screen'}</span>
            </Button>
            <Button variant="outline" onClick={() => setExitOpen(true)}>
              <DoorOpen className="h-4 w-4" />
              Exit
            </Button>
            <Button variant="outline" onClick={completeSession} disabled={busy}>
              Complete
            </Button>
          </>
        }
      />

      <div className="grid gap-5">
        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_20rem]">
          <ProgressTracker session={session} />
          <SessionTimer remainingSeconds={remainingSeconds} lowTime={lowTime} started={session.status === 'IN_PROGRESS'} />
        </div>

        {lowTime ? (
          <div className="rounded-lg border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive">
            Time is running low. Save or submit your current answer soon.
          </div>
        ) : null}

        <div className="grid gap-5 xl:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
          <QuestionPanel question={question} session={session} />
          <AnswerEditor
            question={question}
            value={answer}
            submitted={submitted}
            disabled={busy || expired}
            onChange={setAnswer}
            onSaveDraft={() => void saveResponse('DRAFT')}
            onSubmitAnswer={() => void saveResponse('SUBMITTED')}
          />
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Navigation</CardTitle>
            <CardDescription>Submitted answers are required before advancing.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-muted-foreground">
              Current answer status: {submitted ? 'Submitted' : currentResponse ? 'Draft saved' : 'Not saved'}
            </p>
            <Button onClick={moveNext} disabled={busy || expired}>
              <StepForward className="h-4 w-4" />
              Next question
            </Button>
          </CardContent>
        </Card>
      </div>

      <ExitConfirmation
        open={exitOpen}
        onCancel={() => setExitOpen(false)}
        onConfirm={() => router.push('/dashboard' as Route)}
      />
    </div>
  );
}
