import { redirect } from 'next/navigation';
import { getAuthUser } from '@/lib/auth';

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const isAuthenticated = await getAuthUser();

  if (!isAuthenticated) {
    redirect('/auth/login');
  }

  return (
    <div className="min-h-screen bg-slate-950 overflow-x-hidden">
      {children}
    </div>
  );
}
