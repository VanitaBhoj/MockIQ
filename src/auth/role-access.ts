import { UserRole } from '../generated/prisma/client.js';

/** Content admins retain all normal InterviewIQ user capabilities. */
export const hasUserAccess = (role: UserRole): boolean =>
  role === UserRole.CANDIDATE || role === UserRole.CONTENT_ADMIN;
