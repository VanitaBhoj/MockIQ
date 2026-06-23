'use client';

import type { Route } from 'next';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowRight, ClipboardList, RotateCcw } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { EmptyState } from '@/components/common/empty-state';
import { showToast } from '@/components/feedback/toast';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { AdaptiveModePanel } from '@/features/interview-setup/components/adaptive-mode-panel';
import { TemplateSelection } from '@/features/interview-setup/components/template-selection';
import {
  useCreateInterviewSessionMutation,
  useGenerateAdaptiveQuestionsMutation,
  useQuestionBankAvailabilityQuery,
} from '@/features/interview-setup/api/interview-setup.queries';
import {
  interviewSetupSchema,
  type InterviewSetupFormValues,
} from '@/features/interview-setup/schemas/interview-setup.schema';
import type {
  AdaptiveQuestionResponse,
  InterviewTemplate,
} from '@/features/interview-setup/types/interview-setup.types';
import { difficultyOptions } from '@/features/questions/constants/question-options';
import { normalizeApiError } from '@/services/api-client';

const languageOptions = ['English', 'Hindi', 'Spanish', 'French', 'German', 'Japanese'];

const defaultValues: InterviewSetupFormValues = {
  interviewType: '',
  targetRole: '',
  difficulty: 'MEDIUM',
  language: 'English',
  templateId: '',
  mode: 'QUESTION_BANK',
  questionType: 'TEXT',
  questionCount: 5,
};

const normalize = (value: string) => value.trim().toLowerCase();

function applyTemplate(
  template: InterviewTemplate,
  setValue: ReturnType<typeof useForm<InterviewSetupFormValues>>['setValue'],
) {
  setValue('templateId', template.id, { shouldValidate: true, shouldDirty: true });
  setValue('interviewType', template.interviewType, { shouldValidate: true, shouldDirty: true });
  setValue('targetRole', template.targetRole, { shouldValidate: true, shouldDirty: true });
  setValue('difficulty', template.difficulty, { shouldValidate: true, shouldDirty: true });
}

export function InterviewSetupForm({ templates }: { templates: InterviewTemplate[] }) {
  const router = useRouter();
  const questionAvailability = useQuestionBankAvailabilityQuery();
  const createSession = useCreateInterviewSessionMutation();
  const generateAdaptiveQuestions = useGenerateAdaptiveQuestionsMutation();
  const [adaptiveResult, setAdaptiveResult] = useState<AdaptiveQuestionResponse | null>(null);

  const form = useForm<InterviewSetupFormValues>({
    resolver: zodResolver(interviewSetupSchema),
    defaultValues,
  });

  const mode = form.watch('mode');
  const selectedTemplateId = form.watch('templateId');
  const interviewType = form.watch('interviewType');
  const targetRole = form.watch('targetRole');
  const difficulty = form.watch('difficulty');

  useEffect(() => {
    if (!templates.length || form.getValues('templateId')) {
      return;
    }

    applyTemplate(templates[0], form.setValue);
  }, [form, templates]);

  const templateOptions = useMemo(
    () => ({
      interviewTypes: Array.from(new Set(templates.map((template) => template.interviewType))).sort(),
      targetRoles: Array.from(new Set(templates.map((template) => template.targetRole))).sort(),
    }),
    [templates],
  );

  const matchingTemplates = useMemo(
    () =>
      templates.filter(
        (template) =>
          (!interviewType || normalize(template.interviewType).includes(normalize(interviewType))) &&
          (!targetRole || normalize(template.targetRole).includes(normalize(targetRole))) &&
          template.difficulty === difficulty,
      ),
    [difficulty, interviewType, targetRole, templates],
  );

  const selectedTemplate = templates.find((template) => template.id === selectedTemplateId);
  const isSubmitting = createSession.isPending || generateAdaptiveQuestions.isPending;

  const submit = async (values: InterviewSetupFormValues) => {
    if (values.mode === 'ADAPTIVE_AI') {
      router.push('/interview/adaptive' as Route);
      return;
    }

    const selected = templates.find((template) => template.id === values.templateId);

    if (!selected) {
      form.setError('templateId', { message: 'Select a published interview template.' });
      return;
    }

    const setupPayload = {
      interviewType: selected.interviewType,
      targetRole: selected.targetRole,
      difficulty: selected.difficulty,
      language: values.language,
      templateId: selected.id,
    };

    try {
      const session = await createSession.mutateAsync(setupPayload);
      showToast.success('Interview session created.');
      router.replace(`/interview/session/${session.id}` as Route);
    } catch (error) {
      showToast.error(normalizeApiError(error).message);
    }
  };

  if (!templates.length) {
    return (
      <EmptyState
        icon={ClipboardList}
        title="No published templates"
        description="Interview setup needs at least one published template from the backend before a session can be created."
      />
    );
  }

  return (
    <form className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_22rem]" onSubmit={form.handleSubmit(submit)}>
      <div className="grid gap-5">
        <Card>
          <CardHeader>
            <CardTitle>Session details</CardTitle>
            <CardDescription>Select the role context and a matching published template.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-5">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="grid gap-2">
                <Label htmlFor="interviewType">Interview type</Label>
                <Input id="interviewType" list="interview-types" {...form.register('interviewType')} />
                <datalist id="interview-types">
                  {templateOptions.interviewTypes.map((option) => (
                    <option key={option} value={option} />
                  ))}
                </datalist>
                {form.formState.errors.interviewType ? (
                  <p className="text-sm text-destructive">{form.formState.errors.interviewType.message}</p>
                ) : null}
              </div>
              <div className="grid gap-2">
                <Label htmlFor="targetRole">Target role</Label>
                <Input id="targetRole" list="target-roles" {...form.register('targetRole')} />
                <datalist id="target-roles">
                  {templateOptions.targetRoles.map((option) => (
                    <option key={option} value={option} />
                  ))}
                </datalist>
                {form.formState.errors.targetRole ? (
                  <p className="text-sm text-destructive">{form.formState.errors.targetRole.message}</p>
                ) : null}
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="grid gap-2">
                <Label htmlFor="difficulty">Difficulty</Label>
                <select
                  id="difficulty"
                  className="h-10 rounded-md border border-input bg-background px-3 text-sm"
                  {...form.register('difficulty')}
                >
                  {difficultyOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="language">Preferred language</Label>
                <select
                  id="language"
                  className="h-10 rounded-md border border-input bg-background px-3 text-sm"
                  {...form.register('language')}
                >
                  {languageOptions.map((language) => (
                    <option key={language} value={language}>
                      {language}
                    </option>
                  ))}
                </select>
                {form.formState.errors.language ? (
                  <p className="text-sm text-destructive">{form.formState.errors.language.message}</p>
                ) : null}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Interview template</CardTitle>
            <CardDescription>Only published templates returned by the backend are available.</CardDescription>
          </CardHeader>
          <CardContent>
            <TemplateSelection
              templates={matchingTemplates}
              selectedTemplateId={selectedTemplateId}
              onSelect={(template) => applyTemplate(template, form.setValue)}
            />
            {form.formState.errors.templateId ? (
              <p className="mt-3 text-sm text-destructive">{form.formState.errors.templateId.message}</p>
            ) : null}
          </CardContent>
        </Card>
      </div>

      <aside className="grid content-start gap-5">
        <Card>
          <CardHeader>
            <CardTitle>Question mode</CardTitle>
            <CardDescription>AI generation runs only when adaptive mode is selected.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-3">
            <label className="flex cursor-pointer gap-3 rounded-md border p-3 text-sm">
              <input type="radio" value="QUESTION_BANK" className="mt-1" {...form.register('mode')} />
              <span>
                <span className="block font-medium">Question bank</span>
                <span className="block text-muted-foreground">Use the selected template.</span>
              </span>
            </label>
            <label className="flex cursor-pointer gap-3 rounded-md border p-3 text-sm">
              <input type="radio" value="ADAPTIVE_AI" className="mt-1" {...form.register('mode')} />
              <span>
                <span className="block font-medium">Adaptive AI</span>
                <span className="block text-muted-foreground">Try AI generation before setup.</span>
              </span>
            </label>
          </CardContent>
        </Card>

        <AdaptiveModePanel
          enabled={mode === 'ADAPTIVE_AI'}
          isGenerating={generateAdaptiveQuestions.isPending}
          result={adaptiveResult}
          questionTypeField={form.register('questionType')}
          questionCountField={form.register('questionCount', { valueAsNumber: true })}
        />

        <Card>
          <CardHeader>
            <CardTitle>Ready state</CardTitle>
            <CardDescription>{selectedTemplate ? selectedTemplate.title : 'Select a template to continue.'}</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-3 text-sm text-muted-foreground">
            {questionAvailability.data ? (
              <p>{questionAvailability.data.pagination.total} active question-bank records are visible to this account.</p>
            ) : null}
            {createSession.error ? (
              <p className="rounded-md border border-destructive/25 bg-destructive/5 px-3 py-2 text-destructive">
                {normalizeApiError(createSession.error).message}
              </p>
            ) : null}
            <div className="flex gap-2">
              <Button type="button" variant="outline" onClick={() => form.reset(defaultValues)} disabled={isSubmitting}>
                <RotateCcw className="h-4 w-4" />
                Reset
              </Button>
              <Button type="submit" className="flex-1" disabled={isSubmitting || !selectedTemplateId}>
                {isSubmitting ? 'Creating' : mode === 'ADAPTIVE_AI' ? 'Open adaptive AI' : 'Create session'}
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </CardContent>
        </Card>
      </aside>
    </form>
  );
}
