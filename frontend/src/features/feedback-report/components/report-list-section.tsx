import type { LucideIcon } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export function ReportListSection({
  title,
  items,
  icon: Icon,
}: {
  title: string;
  items: string[];
  icon: LucideIcon;
}) {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <Icon className="h-5 w-5 text-primary" />
          <CardTitle>{title}</CardTitle>
        </div>
      </CardHeader>
      <CardContent>
        {items.length ? (
          <ul className="grid gap-3">
            {items.map((item) => (
              <li key={item} className="rounded-md border bg-muted/20 px-3 py-2 text-sm leading-6">
                {item}
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-muted-foreground">No items returned by the backend for this section.</p>
        )}
      </CardContent>
    </Card>
  );
}
