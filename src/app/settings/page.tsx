import { AppShell } from '@/components/app-shell';
import { requireAdmin } from '@/lib/auth';
import { SettingsForm } from '@/components/settings-form';

export default async function SettingsPage() {
  await requireAdmin();
  return <AppShell><SettingsForm /></AppShell>;
}
