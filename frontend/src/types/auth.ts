export type UserRole = 'CANDIDATE' | 'COACH' | 'CONTENT_ADMIN' | 'PLACEMENT_OFFICER';

export type AuthUser = {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
  status: string;
};

export type TokenPair = {
  accessToken: string;
  refreshToken: string;
  accessTokenExpiresIn: string;
  refreshTokenExpiresIn: string;
};

export type AuthResponse = {
  user: AuthUser;
  tokens: TokenPair;
};
