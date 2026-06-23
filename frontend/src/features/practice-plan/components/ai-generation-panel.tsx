'use client';

import { BrainCircuit, Info } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import type { ScoreTrendPoint } from '@/features/practice-plan/types/practice-plan.types';

export function AIGenerationPanel({
  sessionId,
  latestPoint,
  isGenerating,
  onGenerate,
}: {
  sessionId: string | null;
  latestPoint: ScoreTrendPoint | null;
  isGenerating: boolean;
  onGenerate: (regenerate: boolean) => void;
}) {
  const [regenerate, setRegenerate] = useState(false);

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <BrainCircuit className="h-5 w-5 text-primary" />
          <CardTitle>AI practice plan</CardTitle>
        </div>
        <CardDescription>Optional generation based only on completed evaluation weaknesses.</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-4">
        {sessionId ? (
          <>
            <div className="rounded-md border bg-muted/20 p-3 text-sm text-muted-foreground">
              Source session: <span className="font-medium text-foreground">{sessionId}</span>
              {latestPoint ? <span className="block">Latest evaluated score: {latestPoint.value}%</span> : null}
            </div>
            <label className="flex items-start gap-3 text-sm">
              <input
                type="checkbox"
                className="mt-1"
                checked={regenerate}
                onChange={(event) => setRegenerate(event.target.checked)}
              />
              <span>
                <span className="block font-medium">Regenerate existing session tasks</span>
                <span className="block text-muted-foreground">Use only when you want backend regeneration for this session.</span>
              </span>
            </label>
            <Button onClick={() => onGenerate(regenerate)} disabled={isGenerating}>
              <BrainCircuit className="h-4 w-4" />
              {isGenerating ? 'Generating' : 'Generate from evaluation'}
            </Button>
          </>
        ) : (
          <div className="flex gap-3 rounded-md border bg-muted/20 p-3 text-sm text-muted-foreground">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
            <div>
              <Label className="font-medium text-foreground">No evaluated session found</Label>
              <p className="mt-1">Generate becomes available after an evaluated session exists or when opened with a session id.</p>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
