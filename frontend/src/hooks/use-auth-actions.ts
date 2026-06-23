'use client';

import { useMutation } from '@tanstack/react-query';
import { signInWithPopup } from 'firebase/auth';
import type { Route } from 'next';
import { useRouter, useSearchParams } from 'next/navigation';
import { showToast } from '@/components/feedback/toast';
import { AUTH_REDIRECT_PARAM } from '@/constants/auth';
import { getDefaultRouteForRole, isSafeInternalRedirect } from '@/lib/auth-routing';
import { firebaseAuth, googleAuthProvider } from '@/lib/firebase';
import type { LoginFormValues, RegisterFormValues } from '@/schemas/auth.schema';
import { authService } from '@/services/auth.service';
import { normalizeApiError } from '@/services/api-client';
import { useAuth } from '@/providers/auth-provider';

export function useLoginAction(loginMode: 'USER' | 'ADMIN' = 'USER') {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { setSession } = useAuth();

  return useMutation({
    mutationFn: async (payload: LoginFormValues) => {
      const response = await authService.login(payload);

      if (loginMode === 'ADMIN' && response.user.role !== 'CONTENT_ADMIN') {
        throw new Error('This account does not have administrator access. Choose User Login or use an admin account.');
      }

      return response;
    },
    onSuccess: (data) => {
      setSession(data);
      showToast.success('Signed in successfully.');
      const redirect = searchParams.get(AUTH_REDIRECT_PARAM);
      const defaultRoute =
        loginMode === 'ADMIN'
          ? ('/admin' as Route)
          : data.user.role === 'CONTENT_ADMIN'
            ? ('/dashboard' as Route)
            : getDefaultRouteForRole(data.user.role);
      router.replace(isSafeInternalRedirect(redirect) ? redirect : defaultRoute);
    },
    onError: (error) => {
      showToast.error(normalizeApiError(error).message);
    },
  });
}

export function useGoogleLoginAction() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { setSession } = useAuth();

  return useMutation({
    mutationFn: async () => {
      const credential = await signInWithPopup(firebaseAuth, googleAuthProvider);
      const idToken = await credential.user.getIdToken();
      return authService.loginWithGoogle(idToken);
    },
    onSuccess: (data) => {
      setSession(data);
      showToast.success('Signed in with Google.');
      const redirect = searchParams.get(AUTH_REDIRECT_PARAM);
      router.replace(isSafeInternalRedirect(redirect) ? redirect : getDefaultRouteForRole(data.user.role));
    },
    onError: (error) => {
      showToast.error(normalizeApiError(error).message);
    },
  });
}

export function useRegisterAction() {
  const router = useRouter();
  const { setSession } = useAuth();

  return useMutation({
    mutationFn: (payload: RegisterFormValues) => authService.register(payload),
    onSuccess: (data) => {
      setSession(data);
      showToast.success('Account created.');
      router.replace(getDefaultRouteForRole(data.user.role));
    },
    onError: (error) => {
      showToast.error(normalizeApiError(error).message);
    },
  });
}

export function useLogoutAction() {
  const router = useRouter();
  const { logout } = useAuth();

  return useMutation({
    mutationFn: logout,
    onSuccess: () => {
      showToast.success('Signed out.');
      router.replace('/login' as Route);
    },
    onError: (error) => {
      showToast.error(normalizeApiError(error).message);
    },
  });
}
