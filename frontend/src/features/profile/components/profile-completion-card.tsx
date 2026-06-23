import { CheckCircle2, CircleAlert } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import type { CandidateProfile } from '@/features/profile/types/profile.types';
import { getMissingProfileFields } from '@/features/profile/lib/profile-completion';

export function ProfileCompletionCard({ profile }: { profile: CandidateProfile | null }) {
  const completion = profile?.profileCompletion ?? 0;
  const missingFields = getMissingProfileFields(profile);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Profile completion</CardTitle>
        <CardDescription>{completion}% complete</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-4">
        <Progress value={completion} />
        {missingFields.length > 0 ? (
          <div className="rounded-md border bg-muted/40 p-4">
            <div className="flex items-center gap-2 text-sm font-medium">
              <CircleAlert className="h-4 w-4 text-primary" />
              Missing fields
            </div>
            <ul className="mt-3 grid gap-2 text-sm text-muted-foreground">
              {missingFields.map((field) => (
                <li key={field}>{field}</li>
              ))}
            </ul>
          </div>
        ) : (
          <div className="flex items-center gap-2 rounded-md border bg-secondary p-4 text-sm font-medium text-secondary-foreground">
            <CheckCircle2 className="h-4 w-4" />
            Profile basics are complete.
          </div>
        )}
      </CardContent>
    </Card>
  );
}
