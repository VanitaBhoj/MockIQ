'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { Save } from 'lucide-react';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  difficultyOptions,
  questionCategoryOptions,
  questionStatusOptions,
  questionTypeOptions,
} from '@/features/questions/constants/question-options';
import {
  questionFormSchema,
  toCreateQuestionPayload,
  toUpdateQuestionPayload,
  type QuestionFormValues,
} from '@/features/questions/schemas/question.schema';
import type { Question } from '@/features/questions/types/question.types';
import { normalizeApiError } from '@/services/api-client';

const defaultValues: QuestionFormValues = {
  title: '',
  questionText: '',
  category: 'TECHNICAL',
  subCategory: '',
  difficulty: 'MEDIUM',
  questionType: 'TEXT',
  expectedAnswer: '',
  keywordsText: '',
  tagsText: '',
  status: 'ACTIVE',
};

const toFormValues = (question: Question | null): QuestionFormValues =>
  question
    ? {
        title: question.title,
        questionText: question.questionText,
        category: question.category,
        subCategory: question.subCategory ?? '',
        difficulty: question.difficulty,
        questionType: question.questionType,
        expectedAnswer: question.expectedAnswer ?? '',
        keywordsText: question.keywords.join(', '),
        tagsText: question.tags.join(', '),
        status: question.status,
      }
    : defaultValues;

export function QuestionForm({
  mode,
  question,
  isSubmitting,
  error,
  onSubmit,
}: {
  mode: 'create' | 'edit';
  question?: Question | null;
  isSubmitting: boolean;
  error: unknown;
  onSubmit: (values: ReturnType<typeof toCreateQuestionPayload> | ReturnType<typeof toUpdateQuestionPayload>) => void;
}) {
  const form = useForm<QuestionFormValues>({
    resolver: zodResolver(questionFormSchema),
    defaultValues: toFormValues(question ?? null),
  });

  useEffect(() => {
    form.reset(toFormValues(question ?? null));
  }, [form, question]);

  const submit = (values: QuestionFormValues) => {
    onSubmit(mode === 'create' ? toCreateQuestionPayload(values) : toUpdateQuestionPayload(values));
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>{mode === 'create' ? 'Create question' : 'Edit question'}</CardTitle>
        <CardDescription>Use clear prompts and preparation metadata for interview sessions.</CardDescription>
      </CardHeader>
      <CardContent>
        <form className="grid gap-5" onSubmit={form.handleSubmit(submit)}>
          <div className="grid gap-2">
            <Label htmlFor="title">Title</Label>
            <Input id="title" {...form.register('title')} />
            {form.formState.errors.title ? <p className="text-sm text-destructive">{form.formState.errors.title.message}</p> : null}
          </div>

          <div className="grid gap-2">
            <Label htmlFor="questionText">Question text</Label>
            <Textarea id="questionText" className="min-h-36" {...form.register('questionText')} />
            {form.formState.errors.questionText ? (
              <p className="text-sm text-destructive">{form.formState.errors.questionText.message}</p>
            ) : null}
          </div>

          <div className="grid gap-4 md:grid-cols-4">
            <div className="grid gap-2">
              <Label htmlFor="category">Category</Label>
              <select id="category" className="h-10 rounded-md border border-input bg-background px-3 text-sm" {...form.register('category')}>
                {questionCategoryOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="difficulty">Difficulty</Label>
              <select id="difficulty" className="h-10 rounded-md border border-input bg-background px-3 text-sm" {...form.register('difficulty')}>
                {difficultyOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="questionType">Question type</Label>
              <select id="questionType" className="h-10 rounded-md border border-input bg-background px-3 text-sm" {...form.register('questionType')}>
                {questionTypeOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="status">Status</Label>
              <select id="status" className="h-10 rounded-md border border-input bg-background px-3 text-sm" {...form.register('status')}>
                {questionStatusOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="subCategory">Subcategory</Label>
            <Input id="subCategory" placeholder="Optional" {...form.register('subCategory')} />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="expectedAnswer">Expected answer</Label>
            <Textarea id="expectedAnswer" className="min-h-32" placeholder="Optional" {...form.register('expectedAnswer')} />
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="grid gap-2">
              <Label htmlFor="keywordsText">Keywords</Label>
              <Input id="keywordsText" placeholder="Separate with commas" {...form.register('keywordsText')} />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="tagsText">Tags</Label>
              <Input id="tagsText" placeholder="Separate with commas" {...form.register('tagsText')} />
            </div>
          </div>

          {error ? (
            <p className="rounded-md border border-destructive/25 bg-destructive/5 px-3 py-2 text-sm text-destructive">
              {normalizeApiError(error).message}
            </p>
          ) : null}

          <div className="flex justify-end">
            <Button type="submit" disabled={isSubmitting}>
              <Save className="h-4 w-4" />
              {isSubmitting ? 'Saving' : mode === 'create' ? 'Create question' : 'Save changes'}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
