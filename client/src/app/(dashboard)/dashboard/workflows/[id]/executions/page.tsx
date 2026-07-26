'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useDispatch, useSelector } from 'react-redux';
import Link from 'next/link';
import { ArrowLeft, Clock, Lock, AlertCircle, CheckCircle2, XCircle, Timer, Play, Loader2, RotateCcw } from 'lucide-react';
import { fetchExecutions } from '@/lib/store/slices/executionSlice';
import { addToast } from '@/lib/store/slices/uiSlice';
import { RootState, AppDispatch } from '@/lib/store/store';

function formatTimeAgo(dateString: string) {
  const date = new Date(dateString);
  const now = new Date();
  const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);

  if (seconds < 60) return 'just now';
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

export default function ExecutionHistoryPage() {
  const params = useParams();
  const router = useRouter();
  const workflowId = params.id as string;
  const dispatch = useDispatch<AppDispatch>();
  const { history } = useSelector((state: RootState) => state.execution);
  const { user, token } = useSelector((state: RootState) => state.auth);
  const role = user?.role || 'VIEWER';
  const canExecute = role === 'ADMIN' || role === 'EDITOR' || role === 'EXECUTOR';
  const isViewer = role === 'VIEWER';
  const [triggering, setTriggering] = useState(false);

  useEffect(() => {
    if (workflowId) {
      dispatch(fetchExecutions(workflowId));
    }
  }, [dispatch, workflowId]);

  return (
    <div className="min-h-screen bg-slate-950 p-8 text-slate-200">
      <div className="mx-auto max-w-5xl">
        {/* Header */}
        <header className="mb-8">
          <Link
            href="/dashboard"
            className="mb-4 inline-flex items-center gap-2 text-sm text-slate-400 transition-colors hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Dashboard
          </Link>
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-white">Execution History</h1>
              <p className="text-slate-400">Monitor workflow execution logs and status</p>
            </div>
            <div className="flex items-center gap-3">
              {canExecute && (
                <button
                  disabled={triggering}
                  onClick={async () => {
                    setTriggering(true);
                    try {
                      const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5065';
                      const res = await fetch(`${API_BASE_URL}/api/executions/${workflowId}/trigger`, {
                        method: 'POST',
                        headers: {
                          'Content-Type': 'application/json',
                          Authorization: `Bearer ${token}`,
                        },
                        body: JSON.stringify({ triggerType: 'MANUAL' }),
                      });
                      if (!res.ok) {
                        const errData = await res.json().catch(() => ({}));
                        throw new Error(errData.message || errData.error || 'Failed to trigger');
                      }
                      dispatch(addToast({ type: 'success', message: 'Execution triggered successfully' }));
                      dispatch(fetchExecutions(workflowId));
                    } catch (err: any) {
                      dispatch(addToast({ type: 'error', message: err.message || 'Failed to trigger execution' }));
                    } finally {
                      setTriggering(false);
                    }
                  }}
                  className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-all hover:bg-blue-500 shadow-lg shadow-blue-500/20 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {triggering ? <Loader2 className="h-4 w-4 animate-spin" /> : <Play className="h-4 w-4" />}
                  {triggering ? 'Triggering...' : 'Trigger Execution'}
                </button>
              )}
              {isViewer && (
                <div className="flex items-center gap-2 rounded-full border border-slate-700 bg-slate-800/50 px-3 py-1 text-sm font-medium text-slate-400">
                  <Lock className="h-3 w-3" /> View Only
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Content */}
        <div className="rounded-xl border border-white/5 bg-slate-900/50 backdrop-blur-sm">
          {history.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-800/50 text-slate-500">
                <Clock className="h-6 w-6" />
              </div>
              <h3 className="mt-4 text-lg font-medium text-white">No executions found</h3>
              <p className="mt-1 text-sm text-slate-500">
                This workflow has not been executed yet.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-white/5 bg-slate-900/50 text-slate-400">
                    <th className="px-6 py-3 font-medium">Status</th>
                    <th className="px-6 py-3 font-medium">Started</th>
                    <th className="px-6 py-3 font-medium">Trigger</th>
                    <th className="px-6 py-3 font-medium">Duration</th>
                    <th className="px-6 py-3 font-medium text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {history.map((execution) => (
                    <tr key={execution.id} className="group hover:bg-white/[0.02]">
                      <td className="px-6 py-4">
                        <StatusBadge status={execution.status} />
                      </td>
                      <td className="px-6 py-4 text-slate-300">
                        {new Date(execution.createdAt).toLocaleString()}
                        <div className="text-xs text-slate-500">
                          {formatTimeAgo(execution.createdAt)}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-slate-300">
                        <span className="inline-flex items-center rounded-md bg-slate-800 px-2 py-1 text-xs font-medium text-slate-300">
                          {execution.triggerType || 'Manual'}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-slate-500 font-mono">
                         {execution.startedAt && execution.completedAt
                           ? `${((new Date(execution.completedAt).getTime() - new Date(execution.startedAt).getTime()) / 1000).toFixed(1)}s`
                           : execution.status === 'RUNNING'
                             ? 'Running...'
                             : '--'}
                      </td>
                      <td className="px-6 py-4 text-right">
                        {canExecute && (
                          <button
                            onClick={async () => {
                              try {
                                const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5065';
                                const res = await fetch(`${API_BASE_URL}/api/executions/${execution.id}/replay`, {
                                  method: 'POST',
                                  headers: {
                                    'Content-Type': 'application/json',
                                    Authorization: `Bearer ${token}`,
                                  },
                                });
                                if (!res.ok) {
                                  const err = await res.json().catch(() => ({}));
                                  throw new Error(err.message || err.error || 'Failed to replay');
                                }
                                dispatch(addToast({ type: 'success', message: 'Execution replayed successfully!' }));
                                dispatch(fetchExecutions(workflowId));
                              } catch (err: any) {
                                dispatch(addToast({ type: 'error', message: err.message || 'Failed to replay execution' }));
                              }
                            }}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800/60 px-2.5 py-1 text-xs font-medium text-slate-300 transition-colors hover:border-blue-500/40 hover:bg-slate-800 hover:text-white"
                            title="Replay Execution"
                          >
                            <RotateCcw className="h-3 w-3 text-blue-400" />
                            Replay
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}


function StatusBadge({ status }: { status: string }) {
  const styles = {
    COMPLETED: 'bg-green-500/10 text-green-400 border-green-500/20',
    FAILED: 'bg-red-500/10 text-red-400 border-red-500/20',
    RUNNING: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
    PENDING: 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20',
    IDLE: 'bg-slate-500/10 text-slate-400 border-slate-500/20',
  };

  const icons = {
    COMPLETED: <CheckCircle2 className="h-3 w-3" />,
    FAILED: <XCircle className="h-3 w-3" />,
    RUNNING: <Timer className="h-3 w-3 animate-pulse" />,
    PENDING: <Clock className="h-3 w-3 animate-pulse" />,
    IDLE: <Clock className="h-3 w-3" />,
  };

  const normalizedStatus = status?.toUpperCase() || 'IDLE';
  const style = styles[normalizedStatus as keyof typeof styles] || styles.IDLE;
  const icon = icons[normalizedStatus as keyof typeof icons] || icons.IDLE;

  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${style}`}>
      {icon}
      {normalizedStatus}
    </span>
  );
}
