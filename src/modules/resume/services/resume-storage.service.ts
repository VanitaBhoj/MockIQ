import { createHash, randomUUID } from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { env } from '../../../config/env.js';
import { HttpError } from '../../../common/http-error.js';
import { httpStatus } from '../../../common/http-status.js';

export type StoredResumeFile = {
  storageProvider: string;
  storageBucket: string | null;
  storageKey: string;
  fileHash: string;
};

const safeExtension = (fileName: string): string => {
  const extension = path.extname(fileName).toLowerCase();
  return ['.pdf', '.doc', '.docx'].includes(extension) ? extension : '';
};

const encodeStoragePath = (storageKey: string): string => storageKey.split('/').map(encodeURIComponent).join('/');

export class ResumeStorageService {
  async storePrivateResume(data: {
    candidateId: string;
    originalFileName: string;
    buffer: Buffer;
    mimeType: string;
  }): Promise<StoredResumeFile> {
    const fileHash = createHash('sha256').update(data.buffer).digest('hex');
    const storageKey = `${data.candidateId}/${randomUUID()}${safeExtension(data.originalFileName)}`;

    if (env.RESUME_STORAGE_PROVIDER === 'SUPABASE') {
      await this.storeInSupabase(storageKey, data.buffer, data.mimeType);

      return {
        storageProvider: 'SUPABASE',
        storageBucket: env.SUPABASE_RESUME_BUCKET,
        storageKey,
        fileHash,
      };
    }

    await this.storeLocally(storageKey, data.buffer);

    return {
      storageProvider: 'LOCAL_PRIVATE',
      storageBucket: null,
      storageKey,
      fileHash,
    };
  }

  async createSignedAccessUrl(storageKey: string, expiresInSeconds = 300): Promise<string | null> {
    if (env.RESUME_STORAGE_PROVIDER !== 'SUPABASE') {
      return null;
    }

    this.assertSupabaseConfigured();

    const response = await fetch(
      `${env.SUPABASE_URL}/storage/v1/object/sign/${env.SUPABASE_RESUME_BUCKET}/${encodeStoragePath(storageKey)}`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${env.SUPABASE_SERVICE_ROLE_KEY}`,
          apikey: env.SUPABASE_SERVICE_ROLE_KEY,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ expiresIn: expiresInSeconds }),
      },
    );

    if (!response.ok) {
      throw new HttpError(httpStatus.SERVICE_UNAVAILABLE, 'RESUME_SIGNED_URL_FAILED', 'Could not create private resume access URL.');
    }

    const result = (await response.json()) as { signedURL?: string; signedUrl?: string };
    const signedPath = result.signedURL ?? result.signedUrl;

    return signedPath ? `${env.SUPABASE_URL}/storage/v1${signedPath}` : null;
  }

  private async storeLocally(storageKey: string, buffer: Buffer): Promise<void> {
    const root = path.resolve(process.cwd(), env.RESUME_LOCAL_STORAGE_DIR);
    const targetPath = path.resolve(root, storageKey);

    if (!targetPath.startsWith(root)) {
      throw new HttpError(httpStatus.BAD_REQUEST, 'INVALID_STORAGE_KEY', 'Invalid resume storage path.');
    }

    await fs.mkdir(path.dirname(targetPath), { recursive: true });
    await fs.writeFile(targetPath, buffer, { flag: 'wx', mode: 0o600 });
  }

  private async storeInSupabase(storageKey: string, buffer: Buffer, mimeType: string): Promise<void> {
    this.assertSupabaseConfigured();

    const response = await fetch(
      `${env.SUPABASE_URL}/storage/v1/object/${env.SUPABASE_RESUME_BUCKET}/${encodeStoragePath(storageKey)}`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${env.SUPABASE_SERVICE_ROLE_KEY}`,
          apikey: env.SUPABASE_SERVICE_ROLE_KEY,
          'Content-Type': mimeType,
          'x-upsert': 'false',
        },
        body: buffer,
      },
    );

    if (!response.ok) {
      throw new HttpError(httpStatus.SERVICE_UNAVAILABLE, 'RESUME_STORAGE_FAILED', 'Could not store resume securely.');
    }
  }

  private assertSupabaseConfigured(): void {
    if (!env.SUPABASE_URL || !env.SUPABASE_SERVICE_ROLE_KEY) {
      throw new HttpError(
        httpStatus.SERVICE_UNAVAILABLE,
        'SUPABASE_STORAGE_NOT_CONFIGURED',
        'Supabase resume storage is not configured.',
      );
    }
  }
}
