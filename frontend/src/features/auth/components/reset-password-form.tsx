'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import type { Route } from 'next';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { KeyRound } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { resetPasswordSchema, type ResetPasswordFormValues } from '@/schemas/auth.schema';

const unavailableMessage = 'Password reset is not available from the backend yet.';

export function ResetPasswordForm() {
  const searchParams = useSearchParams();
  const form = useForm<ResetPasswordFormValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: {
      token: searchParams.get('token') ?? '',
      password: '',
      confirmPassword: '',
    },
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle>Reset password</CardTitle>
        <CardDescription>Enter the reset token and your new password.</CardDescription>
      </CardHeader>
      <CardContent>
        <form
          className="grid gap-4"
          onSubmit={form.handleSubmit(() => {
            form.setError('root', { message: unavailableMessage });
          })}
        >
          <div className="grid gap-2">
            <Label htmlFor="token">Reset token</Label>
            <Input id="token" autoComplete="one-time-code" {...form.register('token')} />
            {form.formState.errors.token ? (
              <p className="text-sm text-destructive">{form.formState.errors.token.message}</p>
            ) : null}
          </div>
          <div className="grid gap-2">
            <Label htmlFor="password">New password</Label>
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
          {form.formState.errors.root ? (
            <p className="rounded-md border border-destructive/25 bg-destructive/5 px-3 py-2 text-sm text-destructive">
              {form.formState.errors.root.message}
            </p>
          ) : null}
          <Button type="submit">
            <KeyRound className="h-4 w-4" />
            Update password
          </Button>
        </form>
        <p className="mt-5 text-center text-sm text-muted-foreground">
          Back to{' '}
          <Link className="font-medium text-primary hover:underline" href={'/login' as Route}>
            sign in
          </Link>
        </p>
      </CardContent>
    </Card>
  );
}
