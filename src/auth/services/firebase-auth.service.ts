import { getApp, getApps, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { env } from '../../config/env.js';
import { HttpError } from '../../common/http-error.js';
import { httpStatus } from '../../common/http-status.js';

export type VerifiedGoogleIdentity = {
  uid: string;
  email: string;
  fullName: string;
};

export class FirebaseAuthService {
  async verifyGoogleIdToken(idToken: string): Promise<VerifiedGoogleIdentity> {
    if (!env.FIREBASE_PROJECT_ID) {
      throw new HttpError(
        httpStatus.SERVICE_UNAVAILABLE,
        'FIREBASE_NOT_CONFIGURED',
        'Google sign-in is not configured on the server.',
      );
    }

    const app = getApps().length ? getApp() : initializeApp({ projectId: env.FIREBASE_PROJECT_ID });

    try {
      const token = await getAuth(app).verifyIdToken(idToken);

      if (!token.email || token.email_verified !== true || token.firebase.sign_in_provider !== 'google.com') {
        throw new Error('Token is not a verified Google identity.');
      }

      return {
        uid: token.uid,
        email: token.email.trim().toLowerCase(),
        fullName:
          typeof token.name === 'string' && token.name.trim()
            ? token.name.trim()
            : (token.email.split('@')[0] ?? token.email),
      };
    } catch {
      throw new HttpError(httpStatus.UNAUTHORIZED, 'INVALID_FIREBASE_TOKEN', 'Google sign-in token is invalid or expired.');
    }
  }
}
