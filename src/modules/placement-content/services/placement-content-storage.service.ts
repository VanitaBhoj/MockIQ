import fs from 'node:fs/promises';
import path from 'node:path';
import { env } from '../../../config/env.js';
import { HttpError } from '../../../common/http-error.js';
import { httpStatus } from '../../../common/http-status.js';

const encodeStoragePath = (storageKey: string): string => storageKey.split('/').map(encodeURIComponent).join('/');

export type StoredPlacementPdf = {
  storageProvider: 'LOCAL_PRIVATE' | 'SUPABASE';
  storageBucket: string | null;
  storageKey: string;
};

export type PlacementPdfAccess =
  | { kind: 'LOCAL'; path: string }
  | { kind: 'SIGNED_URL'; url: string };

export class PlacementContentStorageService {
  async storePdf(contentId: string, buffer: Buffer): Promise<StoredPlacementPdf> {
    const storageKey = `${contentId}.pdf`;

    if (env.PLACEMENT_CONTENT_STORAGE_PROVIDER === 'SUPABASE') {
      await this.storeInSupabase(storageKey, buffer);
      return { storageProvider: 'SUPABASE', storageBucket: env.SUPABASE_PLACEMENT_CONTENT_BUCKET, storageKey };
    }

    const target = this.resolveLocalPath(storageKey);
    await fs.mkdir(path.dirname(target), { recursive: true });
    await fs.writeFile(target, buffer, { flag: 'wx', mode: 0o600 });
    return { storageProvider: 'LOCAL_PRIVATE', storageBucket: null, storageKey };
  }

  async getAccess(storageProvider: string, storageKey: string): Promise<PlacementPdfAccess> {
    if (storageProvider === 'SUPABASE') {
      this.assertSupabaseConfigured();
      const response = await fetch(
        `${env.SUPABASE_URL}/storage/v1/object/sign/${env.SUPABASE_PLACEMENT_CONTENT_BUCKET}/${encodeStoragePath(storageKey)}`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${env.SUPABASE_SERVICE_ROLE_KEY}`,
            apikey: env.SUPABASE_SERVICE_ROLE_KEY,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ expiresIn: 300 }),
        },
      );

      if (!response.ok) {
        throw new HttpError(httpStatus.SERVICE_UNAVAILABLE, 'CONTENT_FILE_ACCESS_FAILED', 'Could not open this PDF.');
      }

      const result = (await response.json()) as { signedURL?: string; signedUrl?: string };
      const signedPath = result.signedURL ?? result.signedUrl;
      if (!signedPath) throw new HttpError(httpStatus.SERVICE_UNAVAILABLE, 'CONTENT_FILE_ACCESS_FAILED', 'Could not open this PDF.');
      return { kind: 'SIGNED_URL', url: `${env.SUPABASE_URL}/storage/v1${signedPath}` };
    }

    return { kind: 'LOCAL', path: this.resolveLocalPath(storageKey) };
  }

  async delete(storageProvider: string, storageKey: string): Promise<void> {
    if (storageProvider === 'SUPABASE') {
      this.assertSupabaseConfigured();
      await fetch(`${env.SUPABASE_URL}/storage/v1/object/${env.SUPABASE_PLACEMENT_CONTENT_BUCKET}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${env.SUPABASE_SERVICE_ROLE_KEY}`,
          apikey: env.SUPABASE_SERVICE_ROLE_KEY,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ prefixes: [storageKey] }),
      });
      return;
    }

    await fs.rm(this.resolveLocalPath(storageKey), { force: true });
  }

  private resolveLocalPath(storageKey: string): string {
    const root = path.resolve(process.cwd(), env.PLACEMENT_CONTENT_LOCAL_STORAGE_DIR);
    const target = path.resolve(root, storageKey);
    if (!target.startsWith(`${root}${path.sep}`)) {
      throw new HttpError(httpStatus.BAD_REQUEST, 'INVALID_STORAGE_KEY', 'Invalid placement content storage path.');
    }
    return target;
  }

  private async storeInSupabase(storageKey: string, buffer: Buffer): Promise<void> {
    this.assertSupabaseConfigured();
    const response = await fetch(
      `${env.SUPABASE_URL}/storage/v1/object/${env.SUPABASE_PLACEMENT_CONTENT_BUCKET}/${encodeStoragePath(storageKey)}`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${env.SUPABASE_SERVICE_ROLE_KEY}`,
          apikey: env.SUPABASE_SERVICE_ROLE_KEY,
          'Content-Type': 'application/pdf',
          'x-upsert': 'false',
        },
        body: buffer,
      },
    );
    if (!response.ok) throw new HttpError(httpStatus.SERVICE_UNAVAILABLE, 'CONTENT_STORAGE_FAILED', 'Could not store the PDF.');
  }

  private assertSupabaseConfigured(): void {
    if (!env.SUPABASE_URL || !env.SUPABASE_SERVICE_ROLE_KEY) {
      throw new HttpError(httpStatus.SERVICE_UNAVAILABLE, 'CONTENT_STORAGE_NOT_CONFIGURED', 'Placement content storage is not configured.');
    }
  }
}
