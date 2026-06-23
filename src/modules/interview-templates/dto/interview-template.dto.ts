import type { DifficultyLevel, InterviewTemplateStatus } from '../../../generated/prisma/client.js';
import type { PaginationMeta } from '../../../database/pagination.js';

export type TemplateQuestionDto = {
  id: string;
  title: string;
  category: string;
  difficulty: string;
  questionType: string;
  order: number;
};

export type InterviewTemplateDto = {
  id: string;
  title: string;
  description: string | null;
  interviewType: string;
  targetRole: string;
  difficulty: DifficultyLevel;
  duration: number;
  totalQuestions: number;
  status: InterviewTemplateStatus;
  createdBy: {
    id: string;
    fullName: string;
    email: string;
  };
  questions: TemplateQuestionDto[];
  createdAt: string;
  updatedAt: string;
};

export type CreateInterviewTemplateDto = {
  title: string;
  description?: string | null;
  interviewType: string;
  targetRole: string;
  difficulty: DifficultyLevel;
  duration: number;
  questionIds: string[];
  status?: InterviewTemplateStatus;
};

export type UpdateInterviewTemplateDto = Partial<CreateInterviewTemplateDto>;

export type InterviewTemplateListQueryDto = {
  page?: string;
  limit?: string;
  search?: string;
  difficulty?: DifficultyLevel;
  interviewType?: string;
  targetRole?: string;
  status?: InterviewTemplateStatus;
};

export type InterviewTemplateListDto = {
  items: InterviewTemplateDto[];
  pagination: PaginationMeta;
};
