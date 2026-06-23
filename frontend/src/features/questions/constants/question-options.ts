import type {
  DifficultyLevel,
  QuestionCategory,
  QuestionStatus,
  QuestionType,
} from '@/features/questions/types/question.types';

export const questionCategoryOptions: Array<{ label: string; value: QuestionCategory }> = [
  { label: 'Technical', value: 'TECHNICAL' },
  { label: 'Behavioral', value: 'BEHAVIORAL' },
  { label: 'HR', value: 'HR' },
  { label: 'Aptitude', value: 'APTITUDE' },
  { label: 'System design', value: 'SYSTEM_DESIGN' },
];

export const difficultyOptions: Array<{ label: string; value: DifficultyLevel }> = [
  { label: 'Easy', value: 'EASY' },
  { label: 'Medium', value: 'MEDIUM' },
  { label: 'Hard', value: 'HARD' },
];

export const questionTypeOptions: Array<{ label: string; value: QuestionType }> = [
  { label: 'Text', value: 'TEXT' },
  { label: 'Coding', value: 'CODING' },
  { label: 'MCQ', value: 'MCQ' },
];

export const questionStatusOptions: Array<{ label: string; value: QuestionStatus }> = [
  { label: 'Draft', value: 'DRAFT' },
  { label: 'Active', value: 'ACTIVE' },
  { label: 'Inactive', value: 'INACTIVE' },
  { label: 'Archived', value: 'ARCHIVED' },
];

export const formatQuestionEnum = (value: string): string =>
  value
    .toLowerCase()
    .split('_')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
