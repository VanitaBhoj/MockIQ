import { prisma } from '../../../database/prisma.js';
import type { PlacementContentCategory, PlacementContentType, Prisma } from '../../../generated/prisma/client.js';
import type { CreatePlacementContentDto, UpdatePlacementContentDto } from '../dto/placement-content.dto.js';

export const placementContentSelect = {
  id: true,
  title: true,
  description: true,
  category: true,
  contentType: true,
  fileUrl: true,
  textContent: true,
  storageProvider: true,
  storageBucket: true,
  storageKey: true,
  originalFileName: true,
  mimeType: true,
  fileSizeBytes: true,
  isActive: true,
  createdAt: true,
  updatedAt: true,
  uploadedBy: { select: { id: true, fullName: true } },
} satisfies Prisma.PlacementContentSelect;

export type PlacementContentRecord = Prisma.PlacementContentGetPayload<{ select: typeof placementContentSelect }>;

export type PlacementContentFilters = {
  category?: PlacementContentCategory;
  contentType?: PlacementContentType;
  search?: string;
};

export class PlacementContentRepository {
  create(uploadedById: string, dto: CreatePlacementContentDto): Promise<PlacementContentRecord> {
    return prisma.placementContent.create({ data: { ...dto, uploadedById }, select: placementContentSelect });
  }

  createPdf(data: {
    id: string;
    uploadedById: string;
    title: string;
    description: string;
    category: PlacementContentCategory;
    isActive: boolean;
    fileUrl: string;
    storageProvider: string;
    storageBucket: string | null;
    storageKey: string;
    originalFileName: string;
    mimeType: string;
    fileSizeBytes: number;
  }): Promise<PlacementContentRecord> {
    return prisma.placementContent.create({
      data: { ...data, contentType: 'PDF' },
      select: placementContentSelect,
    });
  }

  findOwnedById(id: string, uploadedById: string): Promise<PlacementContentRecord | null> {
    return prisma.placementContent.findFirst({ where: { id, uploadedById }, select: placementContentSelect });
  }

  findActiveById(id: string): Promise<PlacementContentRecord | null> {
    return prisma.placementContent.findFirst({ where: { id, isActive: true }, select: placementContentSelect });
  }

  list(filters: PlacementContentFilters, options: { uploadedById?: string; activeOnly?: boolean }): Promise<PlacementContentRecord[]> {
    const search = filters.search?.trim();

    return prisma.placementContent.findMany({
      where: {
        ...(options.uploadedById ? { uploadedById: options.uploadedById } : {}),
        ...(options.activeOnly ? { isActive: true } : {}),
        ...(filters.category ? { category: filters.category } : {}),
        ...(filters.contentType ? { contentType: filters.contentType } : {}),
        ...(search
          ? { OR: [{ title: { contains: search, mode: 'insensitive' } }, { description: { contains: search, mode: 'insensitive' } }] }
          : {}),
      },
      orderBy: { createdAt: 'desc' },
      select: placementContentSelect,
    });
  }

  update(id: string, dto: UpdatePlacementContentDto): Promise<PlacementContentRecord> {
    return prisma.placementContent.update({ where: { id }, data: dto, select: placementContentSelect });
  }

  async delete(id: string): Promise<void> {
    await prisma.placementContent.delete({ where: { id } });
  }
}
