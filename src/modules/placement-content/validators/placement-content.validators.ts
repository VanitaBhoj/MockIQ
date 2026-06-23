import { z } from 'zod';
import { PlacementContentCategory, PlacementContentType } from '../../../generated/prisma/client.js';

const resourceUrl = z.union([z.url('Enter a valid public URL.').max(2048), z.string().regex(/^\/content\/[0-9a-f-]+\/file$/i)]);

const nullableUrl = z.preprocess(
  (value) => (typeof value === 'string' && value.trim() === '' ? null : value),
  resourceUrl.nullable().optional(),
);

const nullableText = z.preprocess(
  (value) => (typeof value === 'string' && value.trim() === '' ? null : value),
  z.string().trim().max(50_000).nullable().optional(),
);

const contentFields = {
  title: z.string().trim().min(3).max(180),
  description: z.string().trim().min(10).max(5_000),
  category: z.enum(PlacementContentCategory),
  contentType: z.enum(PlacementContentType),
  fileUrl: nullableUrl,
  textContent: nullableText,
  isActive: z.boolean().optional(),
};

export const createPlacementContentSchema = z
  .object(contentFields)
  .strict()
  .superRefine((value, context) => {
    if (value.contentType === PlacementContentType.TEXT && !value.textContent) {
      context.addIssue({ code: 'custom', path: ['textContent'], message: 'Text content is required for a text resource.' });
    }

    if (value.contentType !== PlacementContentType.TEXT && !value.fileUrl) {
      context.addIssue({ code: 'custom', path: ['fileUrl'], message: 'A public resource URL is required for this content type.' });
    }
  });

export const updatePlacementContentSchema = z
  .object(contentFields)
  .partial()
  .strict()
  .refine((value) => Object.keys(value).length > 0, 'At least one content field is required.');

export const placementContentIdSchema = z.object({
  contentId: z.uuid(),
});

export const placementContentListSchema = z.object({
  category: z.enum(PlacementContentCategory).optional(),
  contentType: z.enum(PlacementContentType).optional(),
  search: z.string().trim().max(180).optional(),
});

export const createPlacementPdfSchema = z.object({
  title: z.string().trim().min(3).max(180),
  description: z.string().trim().min(10).max(5_000),
  category: z.enum(PlacementContentCategory),
  isActive: z.preprocess((value) => value === true || value === 'true', z.boolean()).default(true),
});
