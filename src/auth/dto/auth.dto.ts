import type { UserRole } from '../../generated/prisma/client.js';
import type { AuthUser, TokenPair } from '../types/auth.types.js';

export type RegisterDto = {
  email: string;
  password: string;
  fullName: string;
  role: UserRole;
};

export type LoginDto = {
  email: string;
  password: string;
};

export type GoogleLoginDto = {
  idToken: string;
};

export type RefreshTokenDto = {
  refreshToken: string;
};

export type LogoutDto = {
  refreshToken: string;
};

export type AuthResponseDto = {
  user: AuthUser;
  tokens: TokenPair;
};
