'use client';

import { Search, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  difficultyOptions,
  questionCategoryOptions,
  questionTypeOptions,
} from '@/features/questions/constants/question-options';
import type { QuestionListFilters } from '@/features/questions/types/question.types';

type QuestionFiltersProps = {
  filters: QuestionListFilters;
  onChange: (filters: QuestionListFilters) => void;
};

export function QuestionFilters({ filters, onChange }: QuestionFiltersProps) {
  return (
    <div className="grid gap-3 rounded-lg border bg-card p-4 md:grid-cols-[1.5fr_1fr_1fr_1fr_auto]">
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
        <Input
          className="pl-9"
          placeholder="Search title, text, tags, keywords"
          value={filters.search ?? ''}
          onChange={(event) => onChange({ ...filters, search: event.target.value, page: 1 })}
        />
      </div>
      <select
        className="h-10 rounded-md border border-input bg-background px-3 text-sm"
        value={filters.category ?? ''}
        onChange={(event) =>
          onChange({ ...filters, category: (event.target.value || undefined) as QuestionListFilters['category'], page: 1 })
        }
      >
        <option value="">All categories</option>
        {questionCategoryOptions.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <select
        className="h-10 rounded-md border border-input bg-background px-3 text-sm"
        value={filters.difficulty ?? ''}
        onChange={(event) =>
          onChange({ ...filters, difficulty: (event.target.value || undefined) as QuestionListFilters['difficulty'], page: 1 })
        }
      >
        <option value="">All difficulties</option>
        {difficultyOptions.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <select
        className="h-10 rounded-md border border-input bg-background px-3 text-sm"
        value={filters.questionType ?? ''}
        onChange={(event) =>
          onChange({ ...filters, questionType: (event.target.value || undefined) as QuestionListFilters['questionType'], page: 1 })
        }
      >
        <option value="">All types</option>
        {questionTypeOptions.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <Button
        variant="outline"
        type="button"
        onClick={() => onChange({ page: 1, limit: filters.limit ?? 10 })}
        aria-label="Clear filters"
      >
        <X className="h-4 w-4" />
        Clear
      </Button>
    </div>
  );
}
