import type { PlacementContentCategory, PlacementContentType } from '../../../generated/prisma/client.js';

export type CreatePlacementContentDto = {
  title: string;
  description: string;
  category: PlacementContentCategory;
  contentType: PlacementContentType;
  fileUrl?: string | null;
  textContent?: string | null;
  isActive?: boolean;
};

export type UpdatePlacementContentDto = Partial<CreatePlacementContentDto>;

export type CreatePlacementPdfDto = {
  title: string;
  description: string;
  category: PlacementContentCategory;
  isActive: boolean;
};

export type PlacementContentDto = {
  id: string;
  title: string;
  description: string;
  category: PlacementContentCategory;
  contentType: PlacementContentType;
  fileUrl: string | null;
  textContent: string | null;
  isActive: boolean;
  uploadedBy: { id: string; fullName: string };
  createdAt: string;
  updatedAt: string;
};
