import { randomUUID } from 'node:crypto';
import { AuditAction, PlacementContentType } from '../../../generated/prisma/client.js';
import { AuditRepository } from '../../../auth/repositories/audit.repository.js';
import type { AuthContext } from '../../../auth/types/auth.types.js';
import { HttpError } from '../../../common/http-error.js';
import { httpStatus } from '../../../common/http-status.js';
import type {
  CreatePlacementContentDto,
  CreatePlacementPdfDto,
  PlacementContentDto,
  UpdatePlacementContentDto,
} from '../dto/placement-content.dto.js';
import {
  PlacementContentRepository,
  type PlacementContentFilters,
  type PlacementContentRecord,
} from '../repositories/placement-content.repository.js';
import { PlacementContentStorageService, type PlacementPdfAccess } from './placement-content-storage.service.js';

const toDto = (record: PlacementContentRecord): PlacementContentDto => ({
  id: record.id,
  title: record.title,
  description: record.description,
  category: record.category,
  contentType: record.contentType,
  fileUrl: record.fileUrl,
  textContent: record.textContent,
  isActive: record.isActive,
  uploadedBy: record.uploadedBy,
  createdAt: record.createdAt.toISOString(),
  updatedAt: record.updatedAt.toISOString(),
});

export class PlacementContentService {
  constructor(
    private readonly repository = new PlacementContentRepository(),
    private readonly auditRepository = new AuditRepository(),
    private readonly storageService = new PlacementContentStorageService(),
  ) {}

  async create(adminId: string, dto: CreatePlacementContentDto, context: AuthContext): Promise<PlacementContentDto> {
    const content = await this.repository.create(adminId, dto);
    await this.audit(adminId, AuditAction.CREATE, content.id, 'Placement content created', context);
    return toDto(content);
  }

  async createPdf(
    adminId: string,
    dto: CreatePlacementPdfDto,
    file: Express.Multer.File,
    context: AuthContext,
  ): Promise<PlacementContentDto> {
    if (file.buffer.subarray(0, 5).toString('ascii') !== '%PDF-') {
      throw new HttpError(httpStatus.UNPROCESSABLE_ENTITY, 'INVALID_PDF_CONTENT', 'The uploaded file is not a valid PDF.');
    }

    const id = randomUUID();
    const stored = await this.storageService.storePdf(id, file.buffer);

    try {
      const content = await this.repository.createPdf({
        id,
        uploadedById: adminId,
        ...dto,
        fileUrl: `/content/${id}/file`,
        ...stored,
        originalFileName: file.originalname,
        mimeType: file.mimetype,
        fileSizeBytes: file.size,
      });
      await this.audit(adminId, AuditAction.CREATE, content.id, 'Placement PDF uploaded', context);
      return toDto(content);
    } catch (error) {
      await this.storageService.delete(stored.storageProvider, stored.storageKey).catch(() => undefined);
      throw error;
    }
  }

  async listForAdmin(adminId: string, filters: PlacementContentFilters): Promise<PlacementContentDto[]> {
    return (await this.repository.list(filters, { uploadedById: adminId })).map(toDto);
  }

  async listForUsers(filters: PlacementContentFilters): Promise<PlacementContentDto[]> {
    return (await this.repository.list(filters, { activeOnly: true })).map(toDto);
  }

  async getPdfAccess(id: string): Promise<{ access: PlacementPdfAccess; fileName: string; mimeType: string }> {
    const content = await this.repository.findActiveById(id);
    if (!content || content.contentType !== PlacementContentType.PDF || !content.storageProvider || !content.storageKey) {
      throw new HttpError(httpStatus.NOT_FOUND, 'CONTENT_FILE_NOT_FOUND', 'This PDF resource was not found.');
    }

    return {
      access: await this.storageService.getAccess(content.storageProvider, content.storageKey),
      fileName: content.originalFileName ?? `${content.title}.pdf`,
      mimeType: content.mimeType ?? 'application/pdf',
    };
  }

  async update(
    id: string,
    adminId: string,
    dto: UpdatePlacementContentDto,
    context: AuthContext,
  ): Promise<PlacementContentDto> {
    const existing = await this.requireOwnedContent(id, adminId);
    const merged = { ...existing, ...dto };

    if (merged.contentType === PlacementContentType.TEXT && !merged.textContent) {
      throw new HttpError(httpStatus.BAD_REQUEST, 'TEXT_CONTENT_REQUIRED', 'Text content is required for a text resource.');
    }

    if (merged.contentType !== PlacementContentType.TEXT && !merged.fileUrl) {
      throw new HttpError(httpStatus.BAD_REQUEST, 'CONTENT_URL_REQUIRED', 'A public resource URL is required for this content type.');
    }

    const content = await this.repository.update(id, dto);
    await this.audit(adminId, AuditAction.UPDATE, id, 'Placement content updated', context);
    return toDto(content);
  }

  async delete(id: string, adminId: string, context: AuthContext): Promise<{ id: string }> {
    const existing = await this.requireOwnedContent(id, adminId);
    await this.repository.delete(id);
    if (existing.storageProvider && existing.storageKey) {
      await this.storageService.delete(existing.storageProvider, existing.storageKey).catch(() => undefined);
    }
    await this.audit(adminId, AuditAction.DELETE, id, 'Placement content deleted', context);
    return { id };
  }

  private async requireOwnedContent(id: string, adminId: string): Promise<PlacementContentRecord> {
    const content = await this.repository.findOwnedById(id, adminId);
    if (!content) {
      throw new HttpError(httpStatus.NOT_FOUND, 'PLACEMENT_CONTENT_NOT_FOUND', 'Placement content was not found.');
    }
    return content;
  }

  private async audit(actorId: string, action: AuditAction, entityId: string, description: string, context: AuthContext) {
    await this.auditRepository.create({
      actorId,
      action,
      entityType: 'PlacementContent',
      entityId,
      description,
      ipAddress: context.ipAddress,
      userAgent: context.userAgent,
    });
  }
}
