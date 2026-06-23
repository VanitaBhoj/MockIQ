import type { UserRole, UserStatus } from '../../generated/prisma/client.js';

export type AuthUser = {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
  status: UserStatus;
};

export type JwtTokenType = 'access' | 'refresh';

export type JwtPayload = {
  sub: string;
  email: string;
  role: UserRole;
  type: JwtTokenType;
  jti?: string;
};

export type RefreshJwtPayload = JwtPayload & {
  type: 'refresh';
  jti: string;
};

export type TokenPair = {
  accessToken: string;
  refreshToken: string;
  accessTokenExpiresIn: string;
  refreshTokenExpiresIn: string;
};

export type AuthContext = {
  ipAddress: string | undefined;
  userAgent: string | undefined;
};
