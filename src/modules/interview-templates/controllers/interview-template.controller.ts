import type { Request } from 'express';
import { successResponse } from '../../../common/api-response.js';
import { HttpError } from '../../../common/http-error.js';
import { httpStatus } from '../../../common/http-status.js';
import { asyncHandler } from '../../../utils/async-handler.js';
import type { InterviewTemplateListQueryDto } from '../dto/interview-template.dto.js';
import { InterviewTemplateService } from '../services/interview-template.service.js';

const getAuthContext = (req: Request) => ({
  ipAddress: req.ip || req.socket.remoteAddress,
  userAgent: req.header('User-Agent'),
});

export class InterviewTemplateController {
  constructor(private readonly templateService = new InterviewTemplateService()) {}

  createTemplate = asyncHandler(async (req, res) => {
    if (!req.user) {
      throw new HttpError(httpStatus.UNAUTHORIZED, 'AUTH_REQUIRED', 'Authentication is required.');
    }

    const template = await this.templateService.createTemplate(req.user.id, req.body, getAuthContext(req));
    res.status(httpStatus.CREATED).json(successResponse(template, { requestId: req.requestId }));
  });

  listTemplates = asyncHandler(async (req, res) => {
    if (!req.user) {
      throw new HttpError(httpStatus.UNAUTHORIZED, 'AUTH_REQUIRED', 'Authentication is required.');
    }

    const result = await this.templateService.listTemplates(req.query as InterviewTemplateListQueryDto, req.user.role);
    res.status(httpStatus.OK).json(
      successResponse(result.items, {
        requestId: req.requestId,
        pagination: result.pagination,
      }),
    );
  });

  getTemplate = asyncHandler(async (req, res) => {
    if (!req.user) {
      throw new HttpError(httpStatus.UNAUTHORIZED, 'AUTH_REQUIRED', 'Authentication is required.');
    }

    const template = await this.templateService.getTemplate(req.params.id as string, req.user.role);
    res.status(httpStatus.OK).json(successResponse(template, { requestId: req.requestId }));
  });

  updateTemplate = asyncHandler(async (req, res) => {
    if (!req.user) {
      throw new HttpError(httpStatus.UNAUTHORIZED, 'AUTH_REQUIRED', 'Authentication is required.');
    }

    const template = await this.templateService.updateTemplate(
      req.params.id as string,
      req.user.id,
      req.body,
      getAuthContext(req),
    );
    res.status(httpStatus.OK).json(successResponse(template, { requestId: req.requestId }));
  });

  deleteTemplate = asyncHandler(async (req, res) => {
    if (!req.user) {
      throw new HttpError(httpStatus.UNAUTHORIZED, 'AUTH_REQUIRED', 'Authentication is required.');
    }

    const template = await this.templateService.deleteTemplate(req.params.id as string, req.user.id, getAuthContext(req));
    res.status(httpStatus.OK).json(successResponse(template, { requestId: req.requestId }));
  });
}
