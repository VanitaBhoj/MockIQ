import path from 'node:path';
import type { RequestHandler } from 'express';
import multer from 'multer';
import { HttpError } from '../../../common/http-error.js';
import { httpStatus } from '../../../common/http-status.js';
import { env } from '../../../config/env.js';

export const allowedResumeMimeTypes = new Set([
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
]);

export const allowedResumeExtensions = new Set(['.pdf', '.doc', '.docx']);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: env.RESUME_MAX_FILE_SIZE_BYTES,
    files: 1,
    fields: 1,
    fieldSize: 120_000,
  },
  fileFilter: (_req, file, callback) => {
    const extension = path.extname(file.originalname).toLowerCase();

    if (!allowedResumeMimeTypes.has(file.mimetype) || !allowedResumeExtensions.has(extension)) {
      callback(new HttpError(httpStatus.UNPROCESSABLE_ENTITY, 'INVALID_RESUME_FILE_TYPE', 'Resume must be a PDF, DOC, or DOCX file.'));
      return;
    }

    callback(null, true);
  },
}).single('resume');

export const resumeUploadMiddleware: RequestHandler = (req, res, next) => {
  upload(req, res, (error) => {
    if (error instanceof HttpError) {
      next(error);
      return;
    }

    if (error instanceof multer.MulterError) {
      const isSizeError = error.code === 'LIMIT_FILE_SIZE';

      next(
        new HttpError(
          httpStatus.UNPROCESSABLE_ENTITY,
          isSizeError ? 'RESUME_FILE_TOO_LARGE' : 'RESUME_UPLOAD_INVALID',
          isSizeError ? 'Resume file exceeds the configured size limit.' : 'Resume upload could not be processed.',
        ),
      );
      return;
    }

    if (error) {
      next(new HttpError(httpStatus.BAD_REQUEST, 'RESUME_UPLOAD_FAILED', 'Resume upload failed.'));
      return;
    }

    next();
  });
};
