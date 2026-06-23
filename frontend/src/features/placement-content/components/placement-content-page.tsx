'use client';

import { BookOpen, ExternalLink } from 'lucide-react';
import { EmptyState } from '@/components/common/empty-state';
import { ErrorState } from '@/components/common/error-state';
import { PageHeader } from '@/components/layout/page-header';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { usePlacementContentQuery } from '@/features/placement-content/api/placement-content.queries';
import { openPlacementResource } from '@/features/placement-content/api/placement-content.service';

const label = (value: string) => value.replaceAll('_', ' ').toLowerCase().replace(/\b\w/g, (letter) => letter.toUpperCase());

export function PlacementContentPage() {
  const query = usePlacementContentQuery();

  return (
    <>
      <PageHeader title="Placement Hub" description="Practical preparation material curated for your placement journey." />
      {query.isLoading ? <p className="text-sm text-muted-foreground">Loading resources…</p> : null}
      {query.isError ? <ErrorState title="Resources could not be loaded" message="Please try again." actionLabel="Retry" onAction={() => void query.refetch()} /> : null}
      {query.data?.length === 0 ? <EmptyState icon={BookOpen} title="No resources yet" description="New preparation material will appear here when it is published." /> : null}
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {query.data?.map((content) => (
          <Card key={content.id} className="flex flex-col">
            <CardHeader>
              <p className="text-xs font-medium text-primary">{label(content.category)} · {label(content.contentType)}</p>
              <CardTitle>{content.title}</CardTitle>
              <p className="text-sm leading-6 text-muted-foreground">{content.description}</p>
            </CardHeader>
            <CardContent className="flex flex-1 flex-col justify-between gap-4">
              {content.textContent ? <p className="whitespace-pre-wrap text-sm leading-6">{content.textContent}</p> : <span />}
              {content.fileUrl ? (
                <Button type="button" variant="outline" onClick={() => void openPlacementResource(content)}>Open resource <ExternalLink className="h-4 w-4" /></Button>
              ) : null}
            </CardContent>
          </Card>
        ))}
      </div>
    </>
  );
}
