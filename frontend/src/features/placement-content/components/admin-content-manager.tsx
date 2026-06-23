'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { ExternalLink, FilePlus2, Pencil, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  useAdminPlacementContentQuery,
  useCreatePlacementContentMutation,
  useDeletePlacementContentMutation,
  useUpdatePlacementContentMutation,
  useUploadPlacementPdfMutation,
} from '@/features/placement-content/api/placement-content.queries';
import { openPlacementResource } from '@/features/placement-content/api/placement-content.service';
import {
  placementContentFormSchema,
  toPlacementContentPayload,
  type PlacementContentFormValues,
} from '@/features/placement-content/schemas/placement-content.schema';
import type { PlacementContent } from '@/features/placement-content/types/placement-content.types';

const categories = ['APTITUDE', 'TECHNICAL', 'HR', 'RESUME', 'ROADMAP', 'COMPANY_PREP', 'ANNOUNCEMENT'] as const;
const contentTypes = ['TEXT', 'PDF', 'VIDEO_LINK', 'IMAGE', 'LINK'] as const;
const label = (value: string) => value.replaceAll('_', ' ').toLowerCase().replace(/\b\w/g, (letter) => letter.toUpperCase());

const defaults: PlacementContentFormValues = {
  title: '',
  description: '',
  category: 'TECHNICAL',
  contentType: 'TEXT',
  fileUrl: '',
  textContent: '',
  isActive: true,
};

export function AdminContentManager() {
  const [editing, setEditing] = useState<PlacementContent | null>(null);
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const contentQuery = useAdminPlacementContentQuery();
  const createMutation = useCreatePlacementContentMutation();
  const updateMutation = useUpdatePlacementContentMutation();
  const uploadPdfMutation = useUploadPlacementPdfMutation();
  const deleteMutation = useDeletePlacementContentMutation();
  const form = useForm<PlacementContentFormValues>({ resolver: zodResolver(placementContentFormSchema), defaultValues: defaults });
  const contentType = form.watch('contentType');
  const busy = createMutation.isPending || updateMutation.isPending || uploadPdfMutation.isPending;

  useEffect(() => {
    form.reset(
      editing
        ? {
            title: editing.title,
            description: editing.description,
            category: editing.category,
            contentType: editing.contentType,
            fileUrl: editing.fileUrl ?? '',
            textContent: editing.textContent ?? '',
            isActive: editing.isActive,
          }
        : defaults,
    );
  }, [editing, form]);

  const submit = (values: PlacementContentFormValues) => {
    const payload = toPlacementContentPayload(values);
    if (editing) {
      updateMutation.mutate({ contentId: editing.id, payload }, { onSuccess: () => setEditing(null) });
    } else if (values.contentType === 'PDF') {
      if (!pdfFile) {
        form.setError('fileUrl', { message: 'Select a PDF to upload.' });
        return;
      }
      uploadPdfMutation.mutate(
        {
          title: payload.title,
          description: payload.description,
          category: payload.category,
          isActive: payload.isActive,
          file: pdfFile,
        },
        { onSuccess: () => { form.reset(defaults); setPdfFile(null); } },
      );
    } else {
      createMutation.mutate(payload, { onSuccess: () => form.reset(defaults) });
    }
  };

  const remove = (content: PlacementContent) => {
    if (window.confirm(`Delete “${content.title}”? This cannot be undone.`)) {
      deleteMutation.mutate(content.id, { onSuccess: () => editing?.id === content.id && setEditing(null) });
    }
  };

  return (
    <section className="grid gap-5" aria-labelledby="content-management-title">
      <div>
        <h2 id="content-management-title" className="text-xl font-semibold">Placement content management</h2>
        <p className="mt-1 text-sm text-muted-foreground">Publish focused resources that help candidates move forward in their placement journey.</p>
      </div>
      <div className="grid items-start gap-5 xl:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>{editing ? 'Edit resource' : 'Add a resource'}</CardTitle>
            <CardDescription>Use concise, actionable material from a trustworthy source.</CardDescription>
          </CardHeader>
          <CardContent>
            <form className="grid gap-4" onSubmit={form.handleSubmit(submit)}>
              <div className="grid gap-2">
                <Label htmlFor="content-title">Title</Label>
                <Input id="content-title" {...form.register('title')} />
                {form.formState.errors.title ? <p className="text-sm text-destructive">{form.formState.errors.title.message}</p> : null}
              </div>
              <div className="grid gap-2">
                <Label htmlFor="content-description">Description</Label>
                <Textarea id="content-description" {...form.register('description')} />
                {form.formState.errors.description ? <p className="text-sm text-destructive">{form.formState.errors.description.message}</p> : null}
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="grid gap-2">
                  <Label htmlFor="content-category">Category</Label>
                  <select id="content-category" className="h-10 rounded-md border bg-background px-3 text-sm" {...form.register('category')}>
                    {categories.map((item) => <option key={item} value={item}>{label(item)}</option>)}
                  </select>
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="content-type">Content type</Label>
                  <select id="content-type" className="h-10 rounded-md border bg-background px-3 text-sm" {...form.register('contentType')}>
                    {contentTypes.map((item) => <option key={item} value={item}>{label(item)}</option>)}
                  </select>
                </div>
              </div>
              {contentType === 'TEXT' ? (
                <div className="grid gap-2">
                  <Label htmlFor="text-content">Resource content</Label>
                  <Textarea id="text-content" className="min-h-40" {...form.register('textContent')} />
                  {form.formState.errors.textContent ? <p className="text-sm text-destructive">{form.formState.errors.textContent.message}</p> : null}
                </div>
              ) : contentType === 'PDF' ? (
                <div className="grid gap-2">
                  <Label htmlFor="pdf-file">PDF resource</Label>
                  {editing?.contentType === 'PDF' && editing.fileUrl ? (
                    <div className="rounded-md border bg-muted/40 p-3 text-sm">
                      The uploaded PDF is preserved. Create a new resource to replace the file.
                    </div>
                  ) : (
                    <Input
                      id="pdf-file"
                      type="file"
                      accept="application/pdf,.pdf"
                      onChange={(event) => setPdfFile(event.target.files?.[0] ?? null)}
                    />
                  )}
                  <p className="text-xs text-muted-foreground">PDF only, up to 10 MB. Users must sign in to open it.</p>
                  {form.formState.errors.fileUrl ? <p className="text-sm text-destructive">{form.formState.errors.fileUrl.message}</p> : null}
                </div>
              ) : (
                <div className="grid gap-2">
                  <Label htmlFor="file-url">Public resource URL</Label>
                  <Input id="file-url" type="url" placeholder="https://…" {...form.register('fileUrl')} />
                  {form.formState.errors.fileUrl ? <p className="text-sm text-destructive">{form.formState.errors.fileUrl.message}</p> : null}
                </div>
              )}
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" className="h-4 w-4" {...form.register('isActive')} />
                Visible to users
              </label>
              <div className="flex justify-end gap-2">
                {editing ? <Button type="button" variant="outline" onClick={() => setEditing(null)}>Cancel</Button> : null}
                <Button type="submit" disabled={busy}>
                  <FilePlus2 className="h-4 w-4" />
                  {busy ? 'Saving' : editing ? 'Save changes' : 'Publish resource'}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Uploaded content</CardTitle>
            <CardDescription>{contentQuery.data?.length ?? 0} resources in your workspace.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-3">
            {contentQuery.isLoading ? <p className="text-sm text-muted-foreground">Loading resources…</p> : null}
            {contentQuery.isError ? <p className="text-sm text-destructive">Content could not be loaded.</p> : null}
            {contentQuery.data?.length === 0 ? <p className="rounded-md border border-dashed p-6 text-center text-sm text-muted-foreground">Your published resources will appear here.</p> : null}
            {contentQuery.data?.map((content) => (
              <article key={content.id} className="rounded-lg border p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap gap-2 text-xs text-muted-foreground">
                      <span>{label(content.category)}</span><span>•</span><span>{label(content.contentType)}</span>
                      <span>•</span><span>{content.isActive ? 'Visible' : 'Hidden'}</span>
                    </div>
                    <h3 className="mt-1 font-semibold">{content.title}</h3>
                    <p className="mt-1 text-sm text-muted-foreground">{content.description}</p>
                  </div>
                  <div className="flex gap-1">
                    {content.fileUrl ? <Button type="button" size="icon" variant="ghost" onClick={() => void openPlacementResource(content)} aria-label="Open resource"><ExternalLink className="h-4 w-4" /></Button> : null}
                    <Button size="icon" variant="ghost" onClick={() => setEditing(content)} aria-label="Edit resource"><Pencil className="h-4 w-4" /></Button>
                    <Button size="icon" variant="ghost" onClick={() => remove(content)} aria-label="Delete resource"><Trash2 className="h-4 w-4 text-destructive" /></Button>
                  </div>
                </div>
              </article>
            ))}
          </CardContent>
        </Card>
      </div>
    </section>
  );
}
