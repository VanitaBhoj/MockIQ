import { EditQuestionPageContent } from '@/features/questions/components/edit-question-page-content';

export default async function EditQuestionPage({
  params,
}: {
  params: Promise<{ questionId: string }>;
}) {
  const { questionId } = await params;

  return <EditQuestionPageContent questionId={questionId} />;
}
