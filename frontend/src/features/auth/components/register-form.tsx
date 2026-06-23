'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import type { Route } from 'next';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { ShieldCheck, UserPlus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useRegisterAction } from '@/hooks/use-auth-actions';
import { registerSchema, type RegisterFormValues } from '@/schemas/auth.schema';
import { normalizeApiError } from '@/services/api-client';
import { GoogleSignInButton } from '@/features/auth/components/google-sign-in-button';

export function RegisterForm() {
  const register = useRegisterAction();
  const form = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      fullName: '',
      email: '',
      password: '',
      confirmPassword: '',
      selectedRole: 'USER',
    },
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle>Create account</CardTitle>
        <CardDescription>Choose the workspace that fits how you will use InterviewIQ.</CardDescription>
      </CardHeader>
      <CardContent>
        <form className="grid gap-4" onSubmit={form.handleSubmit((values) => register.mutate(values))}>
          <div className="grid grid-cols-2 gap-3">
            <Button
              type="button"
              variant={form.watch('selectedRole') === 'USER' ? 'default' : 'outline'}
              className="h-auto min-h-20 flex-col py-3"
              onClick={() => form.setValue('selectedRole', 'USER', { shouldValidate: true })}
            >
              <UserPlus className="h-5 w-5" />
              Continue as User
            </Button>
            <Button
              type="button"
              variant={form.watch('selectedRole') === 'ADMIN' ? 'default' : 'outline'}
              className="h-auto min-h-20 flex-col py-3"
              onClick={() => form.setValue('selectedRole', 'ADMIN', { shouldValidate: true })}
            >
              <ShieldCheck className="h-5 w-5" />
              Sign up as Admin
            </Button>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="fullName">Full name</Label>
            <Input id="fullName" autoComplete="name" {...form.register('fullName')} />
            {form.formState.errors.fullName ? (
              <p className="text-sm text-destructive">{form.formState.errors.fullName.message}</p>
            ) : null}
          </div>
          <div className="grid gap-2">
            <Label htmlFor="email">Email</Label>
            <Input id="email" type="email" autoComplete="email" {...form.register('email')} />
            {form.formState.errors.email ? (
              <p className="text-sm text-destructive">{form.formState.errors.email.message}</p>
            ) : null}
          </div>
          <div className="grid gap-2">
            <Label htmlFor="password">Password</Label>
            <Input id="password" type="password" autoComplete="new-password" {...form.register('password')} />
            {form.formState.errors.password ? (
              <p className="text-sm text-destructive">{form.formState.errors.password.message}</p>
            ) : null}
          </div>
          <div className="grid gap-2">
            <Label htmlFor="confirmPassword">Confirm password</Label>
            <Input id="confirmPassword" type="password" autoComplete="new-password" {...form.register('confirmPassword')} />
            {form.formState.errors.confirmPassword ? (
              <p className="text-sm text-destructive">{form.formState.errors.confirmPassword.message}</p>
            ) : null}
          </div>
          {register.error ? (
            <p className="rounded-md border border-destructive/25 bg-destructive/5 px-3 py-2 text-sm text-destructive">
              {normalizeApiError(register.error).message}
            </p>
          ) : null}
          <Button type="submit" disabled={register.isPending}>
            <UserPlus className="h-4 w-4" />
            {register.isPending
              ? 'Creating account'
              : form.watch('selectedRole') === 'ADMIN'
                ? 'Create admin account'
                : 'Create user account'}
          </Button>
        </form>
        {form.watch('selectedRole') === 'USER' ? (
          <div className="mt-4">
            <GoogleSignInButton />
          </div>
        ) : null}
        <p className="mt-5 text-center text-sm text-muted-foreground">
          Already registered?{' '}
          <Link className="font-medium text-primary hover:underline" href={'/login' as Route}>
            Sign in
          </Link>
        </p>
      </CardContent>
    </Card>
  );
}
