import { ShieldAlert } from 'lucide-react';
import { EmptyState } from '@/components/common/empty-state';

export function QuestionPermissionState() {
  return (
    <EmptyState
      icon={ShieldAlert}
      title="Question bank access is restricted"
      description="Question management is available to content admins. Coaches and placement officers can view the bank."
    />
  );
}
