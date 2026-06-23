'use client';

import { useEffect, useState } from 'react';
import type { SessionRuntimeState } from '@/features/interview-arena/types/interview-arena.types';

export function useSessionCountdown(session: SessionRuntimeState | null | undefined) {
  const [remainingSeconds, setRemainingSeconds] = useState<number | null>(session?.remainingTimeSeconds ?? null);

  useEffect(() => {
    setRemainingSeconds(session?.remainingTimeSeconds ?? null);
  }, [session?.id, session?.remainingTimeSeconds, session?.status]);

  useEffect(() => {
    if (!session?.startedAt || session.status !== 'IN_PROGRESS' || remainingSeconds === null) {
      return;
    }

    const interval = window.setInterval(() => {
      setRemainingSeconds((current) => {
        if (current === null) {
          return null;
        }

        return Math.max(current - 1, 0);
      });
    }, 1000);

    return () => window.clearInterval(interval);
  }, [remainingSeconds, session?.startedAt, session?.status]);

  const durationSeconds = (session?.duration ?? 0) * 60;
  const lowTime = remainingSeconds !== null && durationSeconds > 0 && remainingSeconds <= Math.max(300, durationSeconds * 0.1);
  const expired = remainingSeconds === 0 && session?.status === 'IN_PROGRESS';

  return { remainingSeconds, lowTime, expired };
}
