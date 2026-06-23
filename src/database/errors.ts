import { HttpError } from '../common/http-error.js';
import { httpStatus } from '../common/http-status.js';
import { Prisma } from '../generated/prisma/client.js';

export const mapDatabaseError = (error: unknown): HttpError | null => {
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    switch (error.code) {
      case 'P2000':
        return new HttpError(
          httpStatus.BAD_REQUEST,
          'DATABASE_VALUE_TOO_LONG',
          'One or more values are too long for the database field.',
          error.meta,
        );
      case 'P2002':
        return new HttpError(
          httpStatus.CONFLICT,
          'DATABASE_UNIQUE_CONSTRAINT',
          'A record with the same unique value already exists.',
          error.meta,
        );
      case 'P2003':
        return new HttpError(
          httpStatus.CONFLICT,
          'DATABASE_FOREIGN_KEY_CONSTRAINT',
          'The request references a related record that does not exist or cannot be changed.',
          error.meta,
        );
      case 'P2014':
        return new HttpError(
          httpStatus.CONFLICT,
          'DATABASE_RELATION_CONSTRAINT',
          'The requested change violates a required relationship.',
          error.meta,
        );
      case 'P2024':
        return new HttpError(
          httpStatus.SERVICE_UNAVAILABLE,
          'DATABASE_CONNECTION_TIMEOUT',
          'Database connection timed out. Please retry the request.',
          error.meta,
        );
      case 'P2025':
        return new HttpError(
          httpStatus.NOT_FOUND,
          'DATABASE_RECORD_NOT_FOUND',
          'The requested record was not found.',
          error.meta,
        );
      default:
        return new HttpError(
          httpStatus.INTERNAL_SERVER_ERROR,
          'DATABASE_REQUEST_ERROR',
          'A database request failed.',
          error.meta,
        );
    }
  }

  if (error instanceof Prisma.PrismaClientInitializationError) {
    return new HttpError(
      httpStatus.SERVICE_UNAVAILABLE,
      'DATABASE_INITIALIZATION_ERROR',
      'Database connection could not be initialized.',
    );
  }

  if (error instanceof Prisma.PrismaClientValidationError) {
    return new HttpError(
      httpStatus.BAD_REQUEST,
      'DATABASE_VALIDATION_ERROR',
      'Database query validation failed.',
    );
  }

  return null;
};

export const throwMappedDatabaseError = (error: unknown): never => {
  const mappedError = mapDatabaseError(error);

  if (mappedError) {
    throw mappedError;
  }

  throw error;
};
