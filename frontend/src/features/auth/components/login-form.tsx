'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import type { Route } from 'next';
import Link from 'next/link';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { LogIn, ShieldCheck, UserRound } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useLoginAction } from '@/hooks/use-auth-actions';
import { loginSchema, type LoginFormValues } from '@/schemas/auth.schema';
import { normalizeApiError } from '@/services/api-client';
import { GoogleSignInButton } from '@/features/auth/components/google-sign-in-button';

export function LoginForm() {
  const [loginMode, setLoginMode] = useState<'USER' | 'ADMIN'>('USER');
  const login = useLoginAction(loginMode);
  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle>{loginMode === 'ADMIN' ? 'Admin sign in' : 'User sign in'}</CardTitle>
        <CardDescription>
          {loginMode === 'ADMIN'
            ? 'Access platform management and placement content tools.'
            : 'Continue your interview and placement preparation.'}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form className="grid gap-4" onSubmit={form.handleSubmit((values) => login.mutate(values))}>
          <div className="grid grid-cols-2 gap-3">
            <Button
              type="button"
              variant={loginMode === 'USER' ? 'default' : 'outline'}
              className="h-auto min-h-20 flex-col py-3"
              onClick={() => {
                login.reset();
                setLoginMode('USER');
              }}
            >
              <UserRound className="h-5 w-5" />
              User Login
            </Button>
            <Button
              type="button"
              variant={loginMode === 'ADMIN' ? 'default' : 'outline'}
              className="h-auto min-h-20 flex-col py-3"
              onClick={() => {
                login.reset();
                setLoginMode('ADMIN');
              }}
            >
              <ShieldCheck className="h-5 w-5" />
              Admin Login
            </Button>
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
            <Input id="password" type="password" autoComplete="current-password" {...form.register('password')} />
            {form.formState.errors.password ? (
              <p className="text-sm text-destructive">{form.formState.errors.password.message}</p>
            ) : null}
          </div>
          {login.error ? (
            <p className="rounded-md border border-destructive/25 bg-destructive/5 px-3 py-2 text-sm text-destructive">
              {normalizeApiError(login.error).message}
            </p>
          ) : null}
          <Button type="submit" disabled={login.isPending}>
            <LogIn className="h-4 w-4" />
            {login.isPending ? 'Signing in' : loginMode === 'ADMIN' ? 'Sign in as Admin' : 'Sign in as User'}
          </Button>
        </form>
        {loginMode === 'USER' ? (
          <div className="mt-4">
            <GoogleSignInButton />
          </div>
        ) : null}
        <p className="mt-4 text-center text-sm">
          <Link className="font-medium text-primary hover:underline" href={'/forgot-password' as Route}>
            Forgot password?
          </Link>
        </p>
        <p className="mt-5 text-center text-sm text-muted-foreground">
          New here?{' '}
          <Link className="font-medium text-primary hover:underline" href={'/register' as Route}>
            Create an account
          </Link>
        </p>
      </CardContent>
    </Card>
  );
}
