import { AppShell } from '@/components/app-shell';
import { requireAdmin } from '@/lib/auth';
import { NewEmployeeForm } from '@/components/new-employee-form';

export default async function NewEmployeePage() {
  await requireAdmin();
  return <AppShell><NewEmployeeForm /></AppShell>;
}
