import { z } from 'zod';
import type { PlacementContentPayload } from '@/features/placement-content/types/placement-content.types';

export const placementContentFormSchema = z
  .object({
    title: z.string().trim().min(3, 'Enter a useful title.').max(180),
    description: z.string().trim().min(10, 'Describe how this helps candidates.').max(5000),
    category: z.enum(['APTITUDE', 'TECHNICAL', 'HR', 'RESUME', 'ROADMAP', 'COMPANY_PREP', 'ANNOUNCEMENT']),
    contentType: z.enum(['TEXT', 'PDF', 'VIDEO_LINK', 'IMAGE', 'LINK']),
    fileUrl: z.string().max(2048),
    textContent: z.string().max(50_000),
    isActive: z.boolean(),
  })
  .superRefine((value, context) => {
    if (value.contentType === 'TEXT' && !value.textContent.trim()) {
      context.addIssue({ code: 'custom', path: ['textContent'], message: 'Add the resource text.' });
    }

    const isStoredPdf = /^\/content\/[0-9a-f-]+\/file$/i.test(value.fileUrl);
    if (value.contentType !== 'TEXT' && value.contentType !== 'PDF' && !z.url().safeParse(value.fileUrl).success) {
      context.addIssue({ code: 'custom', path: ['fileUrl'], message: 'Enter a valid public resource URL.' });
    }

    if (value.contentType === 'PDF' && value.fileUrl && !isStoredPdf && !z.url().safeParse(value.fileUrl).success) {
      context.addIssue({ code: 'custom', path: ['fileUrl'], message: 'Select a PDF or enter a valid PDF URL.' });
    }
  });

export type PlacementContentFormValues = z.infer<typeof placementContentFormSchema>;

export const toPlacementContentPayload = (values: PlacementContentFormValues): PlacementContentPayload => ({
  ...values,
  title: values.title.trim(),
  description: values.description.trim(),
  fileUrl: values.contentType === 'TEXT' ? null : values.fileUrl.trim() || null,
  textContent: values.contentType === 'TEXT' ? values.textContent.trim() || null : null,
});
