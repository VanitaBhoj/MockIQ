import type { Logger } from 'pino';
import type { UserRole } from '../generated/prisma/client.js';

export type AuthenticatedUser = {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
  status: string;
};

declare global {
  namespace Express {
    interface Request {
      requestId: string;
      log: Logger;
      user?: AuthenticatedUser;
    }
  }
}

export {};
