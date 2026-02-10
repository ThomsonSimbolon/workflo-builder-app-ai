import Link from 'next/link';
import { Plus, Boxes, Lock, Clock } from 'lucide-react';
import { getAuthUser } from '@/lib/auth';
import ViewerInfoBanner from '@/components/dashboard/ViewerInfoBanner';
import EmptyState from '@/components/dashboard/EmptyState';
import DashboardHeader from '@/components/dashboard/DashboardHeader';

const mockWorkflows = [
  { id: '1', name: 'User Onboarding', status: 'Active', version: 'v1.2', updatedAt: '2 hours ago' },
  { id: '2', name: 'Weekly Report', status: 'Draft', version: 'v2.0-draft', updatedAt: '1 day ago' },
  { id: '3', name: 'Payment Processing', status: 'Active', version: 'v3.5', updatedAt: '3 days ago' },
];

export default async function DashboardPage() {
  const user = await getAuthUser();
  const isViewer = user?.role === 'VIEWER';
  const isEditor = user?.role === 'EDITOR' || user?.role === 'ADMIN';

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200">
      <DashboardHeader user={user ? { name: (user as any).name, email: (user as any).email, role: user.role } : null} />

      <div className="mx-auto max-w-6xl p-8">
        <header className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white">Workflows</h1>
            <p className="text-slate-400">Manage and orchestrate your business logic</p>
          </div>
          {isEditor && (
            <Link
              href="/editor/new"
              className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 font-medium text-white shadow-lg shadow-blue-500/20 transition-all hover:bg-blue-500"
            >
              <Plus className="h-4 w-4" />
              New Workflow
            </Link>
          )}
        </header>

        {isViewer && <ViewerInfoBanner />}

        {mockWorkflows.length === 0 ? (
          <EmptyState />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {mockWorkflows.map((workflow) => {
              const CardContent = (
                <>
                  <div className="flex items-start justify-between">
                    <div
                      className={`flex h-10 w-10 items-center justify-center rounded-lg transition-colors ${
                        isViewer
                          ? 'bg-slate-800 text-slate-500'
                          : 'bg-blue-500/10 text-blue-400 group-hover:bg-blue-500 group-hover:text-white'
                      }`}
                    >
                      <Boxes className="h-5 w-5" />
                    </div>
                    <div className="flex gap-2">
                      {isViewer && (
                        <span className="flex items-center gap-1 rounded-full border border-slate-700 bg-slate-800/50 px-2 py-0.5 text-xs font-medium text-slate-400">
                          <Lock className="h-3 w-3" /> View Only
                        </span>
                      )}
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-xs font-medium ${
                          workflow.status === 'Active'
                            ? 'border-green-500/20 bg-green-500/10 text-green-400'
                            : 'border-yellow-500/20 bg-yellow-500/10 text-yellow-400'
                        }`}
                      >
                        {workflow.status}
                      </span>
                    </div>
                  </div>

                  <div>
                    <h3
                      className={`font-semibold text-white transition-colors ${
                        !isViewer && 'group-hover:text-blue-400'
                      }`}
                    >
                      {workflow.name}
                    </h3>
                    <div className="flex items-center gap-2 text-sm text-slate-500">
                      <span>{workflow.version}</span>
                      <span>•</span>
                      <span>{workflow.updatedAt}</span>
                    </div>
                    {isViewer && (
                      <p className="mt-1 text-xs text-slate-500">Monitoring enabled</p>
                    )}
                  </div>
                </>
              );

              if (isViewer) {
                // Non-navigable card for VIEWER with explicit action button
                return (
                  <div
                    key={workflow.id}
                    className="relative flex flex-col gap-4 rounded-xl border border-white/5 bg-slate-900/30 p-6 opacity-80 cursor-default"
                  >
                    {CardContent}
                    <div className="mt-2 border-t border-white/5 pt-4">
                      <Link
                        href={`/dashboard/workflows/${workflow.id}/executions`}
                        className="flex w-full items-center justify-center gap-2 rounded-lg border border-slate-700 bg-slate-800/50 px-4 py-2 text-sm font-medium text-slate-300 transition-colors hover:bg-slate-800 hover:text-white"
                      >
                        <Clock className="h-4 w-4" />
                        View Executions
                      </Link>
                    </div>
                  </div>
                );
              }

              if (!isEditor) {
                // EXECUTOR: can read workflows and view/run executions, but not edit
                return (
                  <div
                    key={workflow.id}
                    className="relative flex flex-col gap-4 rounded-xl border border-white/5 bg-slate-900/50 p-6 cursor-default"
                  >
                    {CardContent}
                    <div className="mt-2 border-t border-white/5 pt-4">
                      <Link
                        href={`/dashboard/workflows/${workflow.id}/executions`}
                        className="flex w-full items-center justify-center gap-2 rounded-lg border border-slate-700 bg-slate-800/50 px-4 py-2 text-sm font-medium text-slate-300 transition-colors hover:bg-slate-800 hover:text-white"
                      >
                        <Clock className="h-4 w-4" />
                        View Executions
                      </Link>
                    </div>
                  </div>
                );
              }

              // EDITOR: Interactive link to editor
              return (
                <Link
                  key={workflow.id}
                  href={`/editor/${workflow.id}`}
                  className="group relative flex flex-col gap-4 rounded-xl border border-white/5 bg-slate-900/50 p-6 backdrop-blur-sm transition-all hover:border-blue-500/50 hover:bg-slate-900 hover:shadow-lg hover:shadow-blue-500/10"
                >
                  {CardContent}
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
