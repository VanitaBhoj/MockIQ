import { ACCESS_TOKEN_STORAGE_KEY, REFRESH_TOKEN_STORAGE_KEY } from '@/constants/auth';
import type { TokenPair } from '@/types/auth';

const getStorage = (): Storage | null => (typeof window === 'undefined' ? null : window.sessionStorage);

export const authTokenStorage = {
  getAccessToken: () => getStorage()?.getItem(ACCESS_TOKEN_STORAGE_KEY) ?? null,
  getRefreshToken: () => getStorage()?.getItem(REFRESH_TOKEN_STORAGE_KEY) ?? null,
  setTokens: (tokens: Pick<TokenPair, 'accessToken' | 'refreshToken'>) => {
    const storage = getStorage();

    if (!storage) {
      return;
    }

    storage.setItem(ACCESS_TOKEN_STORAGE_KEY, tokens.accessToken);
    storage.setItem(REFRESH_TOKEN_STORAGE_KEY, tokens.refreshToken);
  },
  clearTokens: () => {
    const storage = getStorage();

    if (!storage) {
      return;
    }

    storage.removeItem(ACCESS_TOKEN_STORAGE_KEY);
    storage.removeItem(REFRESH_TOKEN_STORAGE_KEY);
  },
};
