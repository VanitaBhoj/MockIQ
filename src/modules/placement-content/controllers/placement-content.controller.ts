import type { Request } from 'express';
import { successResponse } from '../../../common/api-response.js';
import { HttpError } from '../../../common/http-error.js';
import { httpStatus } from '../../../common/http-status.js';
import { asyncHandler } from '../../../utils/async-handler.js';
import type { PlacementContentFilters } from '../repositories/placement-content.repository.js';
import { PlacementContentService } from '../services/placement-content.service.js';

const context = (req: Request) => ({ ipAddress: req.ip || req.socket.remoteAddress, userAgent: req.header('User-Agent') });

export class PlacementContentController {
  constructor(private readonly service = new PlacementContentService()) {}

  create = asyncHandler(async (req, res) => {
    if (!req.user) throw new HttpError(httpStatus.UNAUTHORIZED, 'AUTH_REQUIRED', 'Authentication is required.');
    const result = await this.service.create(req.user.id, req.body, context(req));
    res.status(httpStatus.CREATED).json(successResponse(result, { requestId: req.requestId }));
  });

  createPdf = asyncHandler(async (req, res) => {
    if (!req.user) throw new HttpError(httpStatus.UNAUTHORIZED, 'AUTH_REQUIRED', 'Authentication is required.');
    if (!req.file) throw new HttpError(httpStatus.BAD_REQUEST, 'CONTENT_FILE_REQUIRED', 'Select a PDF to upload.');
    const result = await this.service.createPdf(req.user.id, req.body, req.file, context(req));
    res.status(httpStatus.CREATED).json(successResponse(result, { requestId: req.requestId }));
  });

  listAdmin = asyncHandler(async (req, res) => {
    if (!req.user) throw new HttpError(httpStatus.UNAUTHORIZED, 'AUTH_REQUIRED', 'Authentication is required.');
    const result = await this.service.listForAdmin(req.user.id, req.query as PlacementContentFilters);
    res.status(httpStatus.OK).json(successResponse(result, { requestId: req.requestId }));
  });

  listUsers = asyncHandler(async (req, res) => {
    const result = await this.service.listForUsers(req.query as PlacementContentFilters);
    res.status(httpStatus.OK).json(successResponse(result, { requestId: req.requestId }));
  });

  openPdf = asyncHandler(async (req, res) => {
    const result = await this.service.getPdfAccess(req.params.contentId as string);
    if (result.access.kind === 'SIGNED_URL') {
      res.redirect(result.access.url);
      return;
    }

    const safeName = result.fileName.replace(/["\r\n]/g, '');
    res.setHeader('Content-Type', result.mimeType);
    res.setHeader('Content-Disposition', `inline; filename="${safeName}"; filename*=UTF-8''${encodeURIComponent(safeName)}`);
    res.sendFile(result.access.path);
  });

  update = asyncHandler(async (req, res) => {
    if (!req.user) throw new HttpError(httpStatus.UNAUTHORIZED, 'AUTH_REQUIRED', 'Authentication is required.');
    const result = await this.service.update(req.params.contentId as string, req.user.id, req.body, context(req));
    res.status(httpStatus.OK).json(successResponse(result, { requestId: req.requestId }));
  });

  delete = asyncHandler(async (req, res) => {
    if (!req.user) throw new HttpError(httpStatus.UNAUTHORIZED, 'AUTH_REQUIRED', 'Authentication is required.');
    const result = await this.service.delete(req.params.contentId as string, req.user.id, context(req));
    res.status(httpStatus.OK).json(successResponse(result, { requestId: req.requestId }));
  });
}
