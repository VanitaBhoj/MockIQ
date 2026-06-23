import { useEffect, useState } from 'react';

export function useQuestionTimer(questionId: string | undefined, timeLimit: number, active: boolean) {
  const [remainingSeconds, setRemainingSeconds] = useState(timeLimit);

  useEffect(() => {
    if (!questionId || !active) {
      setRemainingSeconds(timeLimit);
      return;
    }

    const storageKey = `interviewiq-question-deadline:${questionId}`;
    const storedDeadline = Number(sessionStorage.getItem(storageKey));
    const deadline = storedDeadline || Date.now() + timeLimit * 1000;
    if (!storedDeadline) sessionStorage.setItem(storageKey, String(deadline));
    setRemainingSeconds(Math.max(0, Math.ceil((deadline - Date.now()) / 1000)));
  }, [active, questionId, timeLimit]);

  useEffect(() => {
    if (!active || remainingSeconds <= 0) return;
    const timer = window.setInterval(() => setRemainingSeconds((value) => Math.max(0, value - 1)), 1000);
    return () => window.clearInterval(timer);
  }, [active, remainingSeconds]);

  return { remainingSeconds, expired: remainingSeconds === 0 };
}
