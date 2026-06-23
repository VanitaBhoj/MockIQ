'use client';

import Link from 'next/link';
import type { Route } from 'next';
import { Archive, Eye, Pencil } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { formatQuestionEnum } from '@/features/questions/constants/question-options';
import { useDeleteQuestionMutation } from '@/features/questions/api/question.queries';
import type { Question } from '@/features/questions/types/question.types';

export function QuestionList({
  questions,
  canManage,
  selectedQuestionId,
  onSelectQuestion,
}: {
  questions: Question[];
  canManage: boolean;
  selectedQuestionId: string | null;
  onSelectQuestion: (question: Question) => void;
}) {
  const deleteQuestion = useDeleteQuestionMutation();

  return (
    <Card>
      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="border-b bg-muted/50 text-xs uppercase text-muted-foreground">
              <tr>
                <th className="px-4 py-3 font-medium">Question</th>
                <th className="px-4 py-3 font-medium">Category</th>
                <th className="px-4 py-3 font-medium">Difficulty</th>
                <th className="px-4 py-3 font-medium">Type</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {questions.map((question) => (
                <tr key={question.id} className="border-b last:border-b-0">
                  <td className="max-w-sm px-4 py-4">
                    <button
                      type="button"
                      className="text-left font-medium text-foreground hover:text-primary"
                      onClick={() => onSelectQuestion(question)}
                    >
                      {question.title}
                    </button>
                    <p className="mt-1 line-clamp-2 text-muted-foreground">{question.questionText}</p>
                  </td>
                  <td className="px-4 py-4">{formatQuestionEnum(question.category)}</td>
                  <td className="px-4 py-4">{formatQuestionEnum(question.difficulty)}</td>
                  <td className="px-4 py-4">{formatQuestionEnum(question.questionType)}</td>
                  <td className="px-4 py-4">{formatQuestionEnum(question.status)}</td>
                  <td className="px-4 py-4">
                    <div className="flex justify-end gap-2">
                      <Button
                        variant={selectedQuestionId === question.id ? 'secondary' : 'outline'}
                        size="sm"
                        onClick={() => onSelectQuestion(question)}
                      >
                        <Eye className="h-4 w-4" />
                        View
                      </Button>
                      {canManage ? (
                        <>
                          <Button variant="outline" size="sm" asChild>
                            <Link href={`/questions/${question.id}/edit` as Route}>
                              <Pencil className="h-4 w-4" />
                              Edit
                            </Link>
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            disabled={deleteQuestion.isPending || question.status === 'ARCHIVED'}
                            onClick={() => {
                              if (window.confirm('Archive this question?')) {
                                deleteQuestion.mutate(question.id);
                              }
                            }}
                          >
                            <Archive className="h-4 w-4" />
                            Archive
                          </Button>
                        </>
                      ) : null}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}
