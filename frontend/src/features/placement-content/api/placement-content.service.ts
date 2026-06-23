import { apiClient, unwrapApiResponse } from '@/services/api-client';
import type { PlacementContent, PlacementContentPayload } from '@/features/placement-content/types/placement-content.types';
import { showToast } from '@/components/feedback/toast';
import { normalizeApiError } from '@/services/api-client';

export const placementContentService = {
  listForAdmin: () => unwrapApiResponse<PlacementContent[]>(apiClient.get('/admin/content')),
  listForUsers: () => unwrapApiResponse<PlacementContent[]>(apiClient.get('/content')),
  create: (payload: PlacementContentPayload) =>
    unwrapApiResponse<PlacementContent>(apiClient.post('/admin/content', payload)),
  uploadPdf: (values: {
    title: string;
    description: string;
    category: PlacementContentPayload['category'];
    isActive: boolean;
    file: File;
  }) => {
    const form = new FormData();
    form.append('title', values.title);
    form.append('description', values.description);
    form.append('category', values.category);
    form.append('isActive', String(values.isActive));
    form.append('file', values.file);
    return unwrapApiResponse<PlacementContent>(apiClient.post('/admin/content/pdf', form));
  },
  update: (contentId: string, payload: PlacementContentPayload) =>
    unwrapApiResponse<PlacementContent>(apiClient.put(`/admin/content/${contentId}`, payload)),
  delete: (contentId: string) => unwrapApiResponse<{ id: string }>(apiClient.delete(`/admin/content/${contentId}`)),
};

export async function openPlacementResource(content: PlacementContent): Promise<void> {
  if (!content.fileUrl) return;

  if (/^https?:\/\//i.test(content.fileUrl)) {
    window.open(content.fileUrl, '_blank', 'noopener,noreferrer');
    return;
  }

  const tab = window.open('about:blank', '_blank');

  try {
    const response = await apiClient.get<Blob>(content.fileUrl, { responseType: 'blob' });
    const objectUrl = URL.createObjectURL(response.data);
    if (tab) tab.location.href = objectUrl;
    window.setTimeout(() => URL.revokeObjectURL(objectUrl), 60_000);
  } catch (error) {
    tab?.close();
    showToast.error(normalizeApiError(error).message);
  }
}
