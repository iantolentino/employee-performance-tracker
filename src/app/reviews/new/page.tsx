import { AppShell } from '@/components/app-shell';
import { requireAdmin } from '@/lib/auth';
import { NewReviewForm } from '@/components/new-review-form';

export default async function NewReviewPage() {
  await requireAdmin();
  return <AppShell><NewReviewForm /></AppShell>;
}
