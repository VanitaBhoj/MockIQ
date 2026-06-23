import { ShieldAlert } from 'lucide-react';
import { EmptyState } from '@/components/common/empty-state';

export function PermissionDenied({
  title = 'Permission denied',
  description,
}: {
  title?: string;
  description: string;
}) {
  return <EmptyState icon={ShieldAlert} title={title} description={description} />;
}
