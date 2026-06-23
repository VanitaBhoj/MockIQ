import { successResponse } from '../../common/api-response.js';
import { httpStatus } from '../../common/http-status.js';
import { asyncHandler } from '../../utils/async-handler.js';
import { CommunicationFeedbackService } from '../services/communication-feedback.service.js';

export class CommunicationFeedbackController {
  constructor(private readonly communicationFeedbackService = new CommunicationFeedbackService()) {}

  analyzeCommunication = asyncHandler(async (req, res) => {
    const result = await this.communicationFeedbackService.analyzeCommunication(req.user?.id, req.body);

    res.status(httpStatus.OK).json(successResponse(result, { requestId: req.requestId }));
  });
}
