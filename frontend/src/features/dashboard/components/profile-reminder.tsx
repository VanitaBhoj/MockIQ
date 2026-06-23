import Link from 'next/link';
import { CircleAlert } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

export function ProfileCompletionReminder() {
  return (
    <Card>
      <CardContent className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex gap-3">
          <CircleAlert className="mt-0.5 h-5 w-5 text-primary" />
          <div>
            <h2 className="text-sm font-semibold">Keep your profile current</h2>
            <p className="mt-1 text-sm text-muted-foreground">Profile completion is available on the profile page.</p>
          </div>
        </div>
        <Button variant="outline" size="sm" asChild>
          <Link href="/profile">Review profile</Link>
        </Button>
      </CardContent>
    </Card>
  );
}
