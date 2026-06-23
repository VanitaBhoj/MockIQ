export type QuestionCategory = 'TECHNICAL' | 'BEHAVIORAL' | 'HR' | 'APTITUDE' | 'SYSTEM_DESIGN';
export type DifficultyLevel = 'EASY' | 'MEDIUM' | 'HARD';
export type QuestionType = 'TEXT' | 'CODING' | 'MCQ';
export type QuestionStatus = 'DRAFT' | 'ACTIVE' | 'INACTIVE' | 'ARCHIVED';

export type Question = {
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

export type QuestionListFilters = {
  page?: number;
  limit?: number;
  search?: string;
  category?: QuestionCategory;
  difficulty?: DifficultyLevel;
  questionType?: QuestionType;
  status?: QuestionStatus;
  tag?: string;
};

export type QuestionListResult = {
  items: Question[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
  };
};

export type CreateQuestionPayload = {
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

export type UpdateQuestionPayload = Partial<CreateQuestionPayload> & {
  status?: QuestionStatus;
};
