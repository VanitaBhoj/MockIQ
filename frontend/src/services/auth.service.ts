import { apiClient, unwrapApiResponse } from '@/services/api-client';
import type { LoginFormValues, RegisterFormValues } from '@/schemas/auth.schema';
import type { AuthResponse, AuthUser } from '@/types/auth';

export const authService = {
  login: (payload: LoginFormValues) => unwrapApiResponse<AuthResponse>(apiClient.post('/auth/login', payload)),
  register: (payload: RegisterFormValues) =>
    unwrapApiResponse<AuthResponse>(
      apiClient.post('/auth/register', {
        fullName: payload.fullName,
        email: payload.email,
        password: payload.password,
        role: payload.selectedRole,
      }),
    ),
  loginWithGoogle: (idToken: string) =>
    unwrapApiResponse<AuthResponse>(apiClient.post('/auth/google', { idToken })),
  logout: (refreshToken: string) => unwrapApiResponse<{ message: string }>(apiClient.post('/auth/logout', { refreshToken })),
  refreshToken: (refreshToken: string) =>
    unwrapApiResponse<AuthResponse>(apiClient.post('/auth/refresh-token', { refreshToken })),
  me: () => unwrapApiResponse<AuthUser>(apiClient.get('/auth/me')),
};
