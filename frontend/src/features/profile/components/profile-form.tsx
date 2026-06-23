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
import { useUpdateProfileMutation } from '@/features/profile/api/profile.queries';
import {
  nullableText,
  parseSkills,
  profileFormSchema,
  type ProfileFormValues,
} from '@/features/profile/schemas/profile.schema';
import type { Profile } from '@/features/profile/types/profile.types';
import { normalizeApiError } from '@/services/api-client';

const toFormValues = (profile: Profile): ProfileFormValues => ({
  fullName: profile.fullName,
  education: profile.candidateProfile?.education ?? '',
  experienceLevel: profile.candidateProfile?.experienceLevel ?? '',
  skillsText: profile.candidateProfile?.skills.join(', ') ?? '',
  resumeSummary: profile.candidateProfile?.resumeSummary ?? '',
  preferredRole: profile.candidateProfile?.preferredRole ?? '',
  targetCompany: profile.candidateProfile?.targetCompany ?? '',
  targetInterviewType: profile.candidateProfile?.targetInterviewType ?? '',
});

export function ProfileForm({ profile }: { profile: Profile }) {
  const updateProfile = useUpdateProfileMutation();
  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(profileFormSchema),
    defaultValues: toFormValues(profile),
  });

  useEffect(() => {
    form.reset(toFormValues(profile));
  }, [form, profile]);

  const submit = (values: ProfileFormValues) => {
    updateProfile.mutate({
      fullName: values.fullName,
      education: nullableText(values.education),
      experienceLevel: nullableText(values.experienceLevel),
      skills: parseSkills(values.skillsText),
      resumeSummary: nullableText(values.resumeSummary),
      preferredRole: nullableText(values.preferredRole),
      targetCompany: nullableText(values.targetCompany),
      targetInterviewType: nullableText(values.targetInterviewType),
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Profile details</CardTitle>
        <CardDescription>Keep your interview preparation context up to date.</CardDescription>
      </CardHeader>
      <CardContent>
        <form className="grid gap-5" onSubmit={form.handleSubmit(submit)}>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="grid gap-2">
              <Label htmlFor="fullName">Full name</Label>
              <Input id="fullName" autoComplete="name" {...form.register('fullName')} />
              {form.formState.errors.fullName ? (
                <p className="text-sm text-destructive">{form.formState.errors.fullName.message}</p>
              ) : null}
            </div>
            <div className="grid gap-2">
              <Label htmlFor="experienceLevel">Experience level</Label>
              <Input id="experienceLevel" placeholder="Fresher, 1-2 years, internship experience" {...form.register('experienceLevel')} />
              {form.formState.errors.experienceLevel ? (
                <p className="text-sm text-destructive">{form.formState.errors.experienceLevel.message}</p>
              ) : null}
            </div>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="education">College / institute, degree, branch, graduation year</Label>
            <Textarea
              id="education"
              placeholder="Example: ABC Institute, B.Tech, Computer Science, 2026"
              {...form.register('education')}
            />
            {form.formState.errors.education ? (
              <p className="text-sm text-destructive">{form.formState.errors.education.message}</p>
            ) : null}
          </div>

          <div className="grid gap-2">
            <Label htmlFor="skillsText">Skills</Label>
            <Input id="skillsText" placeholder="TypeScript, React, Node.js, PostgreSQL" {...form.register('skillsText')} />
            <p className="text-xs text-muted-foreground">Separate skills with commas.</p>
            {form.formState.errors.skillsText ? (
              <p className="text-sm text-destructive">{form.formState.errors.skillsText.message}</p>
            ) : null}
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            <div className="grid gap-2">
              <Label htmlFor="preferredRole">Preferred role</Label>
              <Input id="preferredRole" placeholder="Backend Engineer" {...form.register('preferredRole')} />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="targetCompany">Target company</Label>
              <Input id="targetCompany" placeholder="Company name" {...form.register('targetCompany')} />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="targetInterviewType">Target interview type</Label>
              <Input id="targetInterviewType" placeholder="Technical, HR, behavioral" {...form.register('targetInterviewType')} />
            </div>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="resumeSummary">Resume summary</Label>
            <Textarea
              id="resumeSummary"
              placeholder="Summarize your strongest projects, skills, and preparation context."
              {...form.register('resumeSummary')}
            />
            {form.formState.errors.resumeSummary ? (
              <p className="text-sm text-destructive">{form.formState.errors.resumeSummary.message}</p>
            ) : null}
          </div>

          <div className="grid gap-2 md:grid-cols-2">
            <div className="grid gap-2">
              <Label htmlFor="phoneNumber">Phone number</Label>
              <Input id="phoneNumber" value="" placeholder="Not available" disabled />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="resumeStatus">Resume URL / resume status</Label>
              <Input id="resumeStatus" value={profile.candidateProfile?.resumeSummary ? 'Resume summary available' : 'Not available'} disabled />
            </div>
          </div>

          {updateProfile.error ? (
            <p className="rounded-md border border-destructive/25 bg-destructive/5 px-3 py-2 text-sm text-destructive">
              {normalizeApiError(updateProfile.error).message}
            </p>
          ) : null}

          <div className="flex justify-end">
            <Button type="submit" disabled={updateProfile.isPending || !form.formState.isDirty}>
              <Save className="h-4 w-4" />
              {updateProfile.isPending ? 'Saving' : 'Save profile'}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
