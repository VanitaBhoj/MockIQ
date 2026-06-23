import type { RequestHandler } from 'express';
import { HttpError } from '../../common/http-error.js';
import { httpStatus } from '../../common/http-status.js';
import { UserRole } from '../../generated/prisma/client.js';

export const authorizeRoles = (...allowedRoles: UserRole[]): RequestHandler => {
  return (req, _res, next) => {
    if (!req.user) {
      next(new HttpError(httpStatus.UNAUTHORIZED, 'AUTH_REQUIRED', 'Authentication is required.'));
      return;
    }

    const adminInheritsUserAccess = req.user.role === UserRole.CONTENT_ADMIN && allowedRoles.includes(UserRole.CANDIDATE);

    if (!allowedRoles.includes(req.user.role) && !adminInheritsUserAccess) {
      next(new HttpError(httpStatus.FORBIDDEN, 'INSUFFICIENT_ROLE', 'You do not have permission to access this resource.'));
      return;
    }

    next();
  };
};

export const requireAdmin = authorizeRoles(UserRole.CONTENT_ADMIN);
