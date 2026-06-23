import path from 'node:path';
import type { RequestHandler } from 'express';
import multer from 'multer';
import { HttpError } from '../../../common/http-error.js';
import { httpStatus } from '../../../common/http-status.js';
import { env } from '../../../config/env.js';

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: env.PLACEMENT_CONTENT_MAX_FILE_SIZE_BYTES,
    files: 1,
    fields: 8,
    fieldSize: 60_000,
  },
  fileFilter: (_req, file, callback) => {
    const isPdf = file.mimetype === 'application/pdf' && path.extname(file.originalname).toLowerCase() === '.pdf';

    if (!isPdf) {
      callback(new HttpError(httpStatus.UNPROCESSABLE_ENTITY, 'INVALID_CONTENT_FILE_TYPE', 'Resource file must be a PDF.'));
      return;
    }

    callback(null, true);
  },
}).single('file');

export const placementContentUploadMiddleware: RequestHandler = (req, res, next) => {
  upload(req, res, (error) => {
    if (error instanceof HttpError) {
      next(error);
      return;
    }

    if (error instanceof multer.MulterError) {
      next(
        new HttpError(
          httpStatus.UNPROCESSABLE_ENTITY,
          error.code === 'LIMIT_FILE_SIZE' ? 'CONTENT_FILE_TOO_LARGE' : 'CONTENT_UPLOAD_INVALID',
          error.code === 'LIMIT_FILE_SIZE' ? 'PDF exceeds the configured 10 MB limit.' : 'PDF upload could not be processed.',
        ),
      );
      return;
    }

    if (error) {
      next(new HttpError(httpStatus.BAD_REQUEST, 'CONTENT_UPLOAD_FAILED', 'PDF upload failed.'));
      return;
    }

    next();
  });
};
