import type { DifficultyLevel, QuestionCategory, QuestionStatus, QuestionType } from '../../../generated/prisma/client.js';
import type { PaginationMeta } from '../../../database/pagination.js';

export type QuestionDto = {
  id: string;
  title: string;
  questionText: string;
  category: QuestionCategory;
  subCategory: string | null;
  difficulty: DifficultyLevel;
  questionType: QuestionType;
  expectedAnswer: string | null;
  keywords: string[];
  tags: string[];
  createdBy: {
    id: string;
    fullName: string;
    email: string;
  };
  status: QuestionStatus;
  createdAt: string;
  updatedAt: string;
};

export type CreateQuestionDto = {
  title: string;
  questionText: string;
  category: QuestionCategory;
  subCategory?: string | null;
  difficulty: DifficultyLevel;
  questionType: QuestionType;
  expectedAnswer?: string | null;
  keywords?: string[];
  tags?: string[];
};

export type UpdateQuestionDto = Partial<CreateQuestionDto> & {
  status?: QuestionStatus;
};

export type QuestionListQueryDto = {
  page?: string;
  limit?: string;
  search?: string;
  category?: QuestionCategory;
  difficulty?: DifficultyLevel;
  questionType?: QuestionType;
  status?: QuestionStatus;
  tag?: string;
};

export type QuestionListDto = {
  items: QuestionDto[];
  pagination: PaginationMeta;
};
