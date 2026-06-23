import { apiClient, unwrapApiResponse } from '@/services/api-client';
import type {
  CandidateResponse,
  CurrentQuestionResponse,
  SaveResponsePayload,
  SessionProgress,
  UpdateResponsePayload,
} from '@/features/interview-arena/types/interview-arena.types';

const sessionPath = (sessionId: string) => `/interview-sessions/${sessionId}`;

export const interviewArenaService = {
  startSession: (sessionId: string) =>
    unwrapApiResponse<CurrentQuestionResponse>(apiClient.post(`${sessionPath(sessionId)}/start`)),
  getCurrentQuestion: (sessionId: string) =>
    unwrapApiResponse<CurrentQuestionResponse>(apiClient.get(`${sessionPath(sessionId)}/current-question`)),
  getProgress: (sessionId: string) =>
    unwrapApiResponse<SessionProgress>(apiClient.get(`${sessionPath(sessionId)}/progress`)),
  listResponses: (sessionId: string) =>
    unwrapApiResponse<CandidateResponse[]>(apiClient.get(`${sessionPath(sessionId)}/responses`)),
  createResponse: (sessionId: string, payload: SaveResponsePayload) =>
    unwrapApiResponse<CandidateResponse>(apiClient.post(`${sessionPath(sessionId)}/responses`, payload)),
  updateResponse: (sessionId: string, responseId: string, payload: UpdateResponsePayload) =>
    unwrapApiResponse<CandidateResponse>(apiClient.patch(`${sessionPath(sessionId)}/responses/${responseId}`, payload)),
  moveNext: (sessionId: string) =>
    unwrapApiResponse<CurrentQuestionResponse>(apiClient.post(`${sessionPath(sessionId)}/next`)),
  completeSession: (sessionId: string) =>
    unwrapApiResponse<SessionProgress>(apiClient.post(`${sessionPath(sessionId)}/complete`)),
};
