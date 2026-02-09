import Link from 'next/link';
import { Plus, Boxes } from 'lucide-react';

const mockWorkflows = [
  { id: '1', name: 'User Onboarding', status: 'Active', version: 'v1.2', updatedAt: '2 hours ago' },
  { id: '2', name: 'Weekly Report', status: 'Draft', version: 'v2.0-draft', updatedAt: '1 day ago' },
  { id: '3', name: 'Payment Processing', status: 'Active', version: 'v3.5', updatedAt: '3 days ago' },
];

export default function DashboardPage() {
  return (
    <div className="min-h-screen bg-slate-950 p-8 text-slate-200">
      <div className="mx-auto max-w-6xl">
        <header className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white">Workflows</h1>
            <p className="text-slate-400">Manage and orchestrate your business logic</p>
          </div>
          <button className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 font-medium text-white shadow-lg shadow-blue-500/20 hover:bg-blue-500 transition-all">
            <Plus className="h-4 w-4" />
            New Workflow
          </button>
        </header>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {mockWorkflows.map((workflow) => (
            <Link
              key={workflow.id}
              href={`/editor/${workflow.id}`}
              className="group relative flex flex-col gap-4 rounded-xl border border-white/5 bg-slate-900/50 p-6 backdrop-blur-sm transition-all hover:border-blue-500/50 hover:bg-slate-900 hover:shadow-lg hover:shadow-blue-500/10"
            >
              <div className="flex items-start justify-between">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-500/10 text-blue-400 group-hover:bg-blue-500 group-hover:text-white transition-colors">
                  <Boxes className="h-5 w-5" />
                </div>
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

              <div>
                <h3 className="font-semibold text-white group-hover:text-blue-400 transition-colors">
                  {workflow.name}
                </h3>
                <p className="text-sm text-slate-500">{workflow.version} • {workflow.updatedAt}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
