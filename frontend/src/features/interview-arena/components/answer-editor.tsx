'use client';

import { Code2, Play, Save, Send } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { runBrowserJavaScript } from '@/features/interview-arena/utils/code-runner';
import type { CodeRunResult, RuntimeQuestion } from '@/features/interview-arena/types/interview-arena.types';

const codingLanguages = ['JavaScript', 'TypeScript', 'Python', 'Java', 'C++'];

export function AnswerEditor({
  question,
  value,
  submitted,
  disabled,
  onChange,
  onSaveDraft,
  onSubmitAnswer,
}: {
  question: RuntimeQuestion;
  value: string;
  submitted: boolean;
  disabled: boolean;
  onChange: (value: string) => void;
  onSaveDraft: () => void;
  onSubmitAnswer: () => void;
}) {
  const [language, setLanguage] = useState('JavaScript');
  const [runResult, setRunResult] = useState<CodeRunResult>({ status: 'idle', output: '' });
  const isCoding = question.questionType === 'CODING';
  const isMcq = question.questionType === 'MCQ';

  const runCode = async () => {
    setRunResult({ status: 'running', output: 'Running...' });
    setRunResult(await runBrowserJavaScript(value, language));
  };

  return (
    <Card className="h-full">
      <CardHeader>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <CardTitle>{isCoding ? 'Code answer' : isMcq ? 'Selected answer' : 'Answer'}</CardTitle>
            <CardDescription>{submitted ? 'This answer has been submitted.' : 'Save drafts before submitting final answers.'}</CardDescription>
          </div>
          {isCoding ? (
            <div className="grid gap-2 sm:w-44">
              <Label htmlFor="coding-language">Language</Label>
              <select
                id="coding-language"
                className="h-11 rounded-xl border border-input bg-white px-3 text-sm shadow-sm outline-none focus:border-primary/60 focus:ring-4 focus:ring-primary/10"
                value={language}
                disabled={disabled || submitted}
                onChange={(event) => setLanguage(event.target.value)}
              >
                {codingLanguages.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </div>
          ) : null}
        </div>
      </CardHeader>
      <CardContent className="grid gap-4">
        <Textarea
          className={isCoding ? 'min-h-[22rem] font-mono text-sm' : 'min-h-[22rem]'}
          value={value}
          disabled={disabled || submitted}
          placeholder={isCoding ? 'Write your solution here.' : isMcq ? 'Enter the selected option and reasoning.' : 'Type your answer here.'}
          onChange={(event) => onChange(event.target.value)}
        />

        {isCoding ? (
          <div className="grid gap-3">
            <div className="flex justify-end">
              <Button type="button" variant="outline" onClick={runCode} disabled={disabled || submitted || runResult.status === 'running'}>
                <Play className="h-4 w-4" />
                Run Code
              </Button>
            </div>
            <div className="rounded-xl border bg-slate-950 p-4 text-slate-100">
              <div className="mb-2 flex items-center gap-2 text-sm font-medium">
                <Code2 className="h-4 w-4 text-primary" />
                Output
              </div>
              <pre className="min-h-20 whitespace-pre-wrap text-sm text-slate-300">
                {runResult.output || 'Run JavaScript or TypeScript code to see output here.'}
              </pre>
            </div>
          </div>
        ) : null}

        <div className="flex flex-col gap-2 sm:flex-row sm:justify-end">
          <Button type="button" variant="outline" onClick={onSaveDraft} disabled={disabled || submitted || !value.trim()}>
            <Save className="h-4 w-4" />
            Save draft
          </Button>
          <Button type="button" onClick={onSubmitAnswer} disabled={disabled || submitted || !value.trim()}>
            <Send className="h-4 w-4" />
            Submit answer
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
