'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Plus, Boxes, Lock, Clock, Play, Loader2 } from 'lucide-react';
import { useSelector, useDispatch } from 'react-redux';
import { RootState, AppDispatch } from '@/lib/store/store';
import { useEffect, useState } from 'react';
import { addToast } from '@/lib/store/slices/uiSlice';
import ViewerInfoBanner from '@/components/dashboard/ViewerInfoBanner';
import EmptyState from '@/components/dashboard/EmptyState';
import DashboardHeader from '@/components/dashboard/DashboardHeader';
import Modal from '@/components/ui/Modal';

interface WorkflowItem {
  id: string;
  name: string;
  activeVersion: { status: string; versionNumber: number } | null;
  updatedAt: string;
}

export default function DashboardPage() {
  const router = useRouter();
  const dispatch = useDispatch<AppDispatch>();
  const { user, token } = useSelector((state: RootState) => state.auth);
  const [workflows, setWorkflows] = useState<WorkflowItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [runningWorkflowId, setRunningWorkflowId] = useState<string | null>(null);

  // Create Workflow Modal
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newName, setNewName] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [creating, setCreating] = useState(false);

  const role = user?.role || 'VIEWER';
  const isViewer = role === 'VIEWER';
  const isEditor = role === 'EDITOR' || role === 'ADMIN';
  const canTrigger = role === 'ADMIN' || role === 'EDITOR' || role === 'EXECUTOR';

  const handleCreateWorkflow = async () => {
    if (!newName.trim()) return;
    setCreating(true);
    try {
      const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5065';
      const res = await fetch(`${API_BASE_URL}/api/workflows`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ name: newName.trim(), description: newDescription.trim() }),
      });
      if (!res.ok) throw new Error('Failed to create workflow');
      const data = await res.json();
      setShowCreateModal(false);
      setNewName('');
      setNewDescription('');
      router.push(`/editor/${data.workflow.id}`);
    } catch (err) {
      console.error('Failed to create workflow:', err);
    } finally {
      setCreating(false);
    }
  };

  useEffect(() => {
    const fetchWorkflows = async () => {
      try {
        const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5065';
        const res = await fetch(`${API_BASE_URL}/api/workflows`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          const data = await res.json();
          const list = Array.isArray(data)
            ? data
            : Array.isArray(data?.workflows)
            ? data.workflows
            : [];
          setWorkflows(list);
        }
      } catch (err) {
        console.error('Failed to fetch workflows:', err);
        setWorkflows([]);
      } finally {
        setLoading(false);
      }
    };

    if (token) {
      fetchWorkflows();
    } else {
      setLoading(false);
    }
  }, [token]);

  const getStatusLabel = (wf: WorkflowItem) => {
    if (wf.activeVersion?.status === 'ACTIVE') return 'Active';
    return 'Draft';
  };

  const getVersionLabel = (wf: WorkflowItem) => {
    if (wf.activeVersion) return `v${wf.activeVersion.versionNumber}`;
    return 'v1-draft';
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200">
      <DashboardHeader user={user ? { name: user.name, email: user.email, role: user.role } : null} />

      <div className="mx-auto max-w-6xl p-8">
        <header className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white">Workflows</h1>
            <p className="text-slate-400">
              {isEditor
                ? 'Manage and orchestrate your business logic'
                : role === 'EXECUTOR'
                  ? 'Run workflows and monitor executions'
                  : 'Monitor workflow execution status'}
            </p>
          </div>
          {isEditor && (
            <button
              onClick={() => setShowCreateModal(true)}
              className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 font-medium text-white shadow-lg shadow-blue-500/20 transition-all hover:bg-blue-500"
            >
              <Plus className="h-4 w-4" />
              New Workflow
            </button>
          )}
        </header>

        {isViewer && <ViewerInfoBanner />}

        {loading ? (
          <div className="flex items-center justify-center py-20 text-slate-500">
            Loading workflows...
          </div>
        ) : !Array.isArray(workflows) || workflows.length === 0 ? (
          <EmptyState />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {workflows.map((workflow) => {
              const status = getStatusLabel(workflow);
              const version = getVersionLabel(workflow);
              const updatedAt = new Date(workflow.updatedAt).toLocaleDateString();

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
                          status === 'Active'
                            ? 'border-green-500/20 bg-green-500/10 text-green-400'
                            : 'border-yellow-500/20 bg-yellow-500/10 text-yellow-400'
                        }`}
                      >
                        {status}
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
                      <span>{version}</span>
                      <span>•</span>
                      <span>{updatedAt}</span>
                    </div>
                    {isViewer && (
                      <p className="mt-1 text-xs text-slate-500">Read-only access</p>
                    )}
                  </div>
                </>
              );

              if (isViewer) {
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
                // EXECUTOR: can read workflows and trigger/view executions, but not edit
                return (
                  <div
                    key={workflow.id}
                    className="group relative flex flex-col gap-4 rounded-xl border border-white/5 bg-slate-900/50 p-6 cursor-default transition-all hover:border-slate-700 hover:bg-slate-900 hover:shadow-md"
                  >
                    {CardContent}
                    <div className="mt-2 border-t border-white/5 pt-4 flex gap-2">
                      {canTrigger && (
                        status === 'Active' ? (
                        <button
                          disabled={runningWorkflowId === workflow.id}
                          onClick={async () => {
                            setRunningWorkflowId(workflow.id);
                            try {
                              const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5065';
                              const res = await fetch(`${API_BASE_URL}/api/executions/${workflow.id}/trigger`, {
                                method: 'POST',
                                headers: {
                                  'Content-Type': 'application/json',
                                  Authorization: `Bearer ${token}`,
                                },
                                body: JSON.stringify({ triggerType: 'MANUAL' }),
                              });
                              if (!res.ok) {
                                const errData = await res.json().catch(() => ({}));
                                throw new Error(errData.message || errData.error || 'Failed to trigger workflow');
                              }
                              dispatch(addToast({ type: 'success', message: `Workflow "${workflow.name}" triggered successfully` }));
                            } catch (err: any) {
                              dispatch(addToast({ type: 'error', message: err.message || 'Failed to trigger workflow' }));
                            } finally {
                              setRunningWorkflowId(null);
                            }
                          }}
                          className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-all hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          {runningWorkflowId === workflow.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <Play className="h-4 w-4" />}
                          {runningWorkflowId === workflow.id ? 'Running...' : 'Run'}
                        </button>
                        ) : (
                        <span className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-slate-700 bg-slate-800/30 px-4 py-2 text-sm font-medium text-slate-500 cursor-not-allowed">
                          <Lock className="h-3.5 w-3.5" />
                          Not Published
                        </span>
                        )
                      )}
                      <Link
                        href={`/dashboard/workflows/${workflow.id}/executions`}
                        className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-slate-700 bg-slate-800/50 px-4 py-2 text-sm font-medium text-slate-300 transition-colors hover:bg-slate-800 hover:text-white"
                      >
                        <Clock className="h-4 w-4" />
                        History
                      </Link>
                    </div>
                  </div>
                );
              }

              // EDITOR / ADMIN: Interactive link to editor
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

      {/* Create Workflow Modal */}
      <Modal isOpen={showCreateModal} onClose={() => setShowCreateModal(false)} title="Create New Workflow">
        <div className="space-y-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-300">
              Workflow Name <span className="text-red-400">*</span>
            </label>
            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="e.g. User Onboarding Flow"
              className="w-full rounded-lg border border-white/10 bg-slate-800/50 px-3 py-2 text-sm text-white placeholder-slate-500 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors"
              autoFocus
              onKeyDown={(e) => e.key === 'Enter' && handleCreateWorkflow()}
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-300">
              Description <span className="text-slate-500">(optional)</span>
            </label>
            <textarea
              value={newDescription}
              onChange={(e) => setNewDescription(e.target.value)}
              placeholder="Describe what this workflow does..."
              rows={3}
              className="w-full rounded-lg border border-white/10 bg-slate-800/50 px-3 py-2 text-sm text-white placeholder-slate-500 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors resize-none"
            />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button
              onClick={() => setShowCreateModal(false)}
              className="rounded-lg border border-white/10 px-4 py-2 text-sm font-medium text-slate-300 hover:bg-white/5 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleCreateWorkflow}
              disabled={!newName.trim() || creating}
              className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-500 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {creating && <Loader2 className="h-4 w-4 animate-spin" />}
              {creating ? 'Creating...' : 'Create Workflow'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
