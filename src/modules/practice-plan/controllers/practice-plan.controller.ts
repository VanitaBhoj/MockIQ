import type { Request } from 'express';
import { successResponse } from '../../../common/api-response.js';
import { HttpError } from '../../../common/http-error.js';
import { httpStatus } from '../../../common/http-status.js';
import { asyncHandler } from '../../../utils/async-handler.js';
import type { UpdatePracticeTaskDto } from '../dto/practice-plan.dto.js';
import { PracticePlanService } from '../services/practice-plan.service.js';

const getAuthContext = (req: Request) => ({
  ipAddress: req.ip || req.socket.remoteAddress,
  userAgent: req.header('User-Agent'),
});

export class PracticePlanController {
  constructor(private readonly practicePlanService = new PracticePlanService()) {}

  generatePracticePlan = asyncHandler(async (req, res) => {
    if (!req.user) {
      throw new HttpError(httpStatus.UNAUTHORIZED, 'AUTH_REQUIRED', 'Authentication is required.');
    }

    const practicePlan = await this.practicePlanService.generatePracticePlan(
      req.params.sessionId as string,
      req.user.id,
      req.user.role,
      getAuthContext(req),
    );

    res.status(httpStatus.CREATED).json(successResponse(practicePlan, { requestId: req.requestId }));
  });

  getPracticePlan = asyncHandler(async (req, res) => {
    if (!req.user) {
      throw new HttpError(httpStatus.UNAUTHORIZED, 'AUTH_REQUIRED', 'Authentication is required.');
    }

    const practicePlan = await this.practicePlanService.getPracticePlan(req.user.id, req.user.role);

    res.status(httpStatus.OK).json(successResponse(practicePlan, { requestId: req.requestId }));
  });

  updateTask = asyncHandler(async (req, res) => {
    if (!req.user) {
      throw new HttpError(httpStatus.UNAUTHORIZED, 'AUTH_REQUIRED', 'Authentication is required.');
    }

    const dto = { ...req.body } as UpdatePracticeTaskDto;

    if (Object.prototype.hasOwnProperty.call(req.body, 'dueDate') && req.body.dueDate !== null && req.body.dueDate !== undefined) {
      dto.dueDate = new Date(req.body.dueDate);
    }

    const updatedTask = await this.practicePlanService.updateTask(
      req.params.taskId as string,
      req.user.id,
      req.user.role,
      dto,
      getAuthContext(req),
    );

    res.status(httpStatus.OK).json(successResponse(updatedTask, { requestId: req.requestId }));
  });
}
