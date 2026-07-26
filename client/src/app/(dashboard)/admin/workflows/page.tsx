'use client';

import { Card } from '@/components/ui/Card';
import Modal from '@/components/ui/Modal';
import { Search, Play, MoreHorizontal, FileText, Clock, Layers, Eye, ListOrdered, PauseCircle, PlayCircle, Trash2, X, CheckCircle, XCircle, AlertTriangle, Zap } from 'lucide-react';
import { useState, useEffect, useRef, useCallback } from 'react';
import { AdminService } from '@/services/admin';
import { useDispatch } from 'react-redux';
import { AppDispatch } from '@/lib/store/store';
import { addToast } from '@/lib/store/slices/uiSlice';

export default function WorkflowsPage() {
  const dispatch = useDispatch<AppDispatch>();
  const [workflows, setWorkflows] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('All Status');

  // Dropdown
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  // Modals
  const [detailsModal, setDetailsModal] = useState<any>(null);
  const [detailsLoading, setDetailsLoading] = useState(false);

  const [execModal, setExecModal] = useState<string | null>(null);
  const [executions, setExecutions] = useState<any[]>([]);
  const [execLoading, setExecLoading] = useState(false);
  const [execPage, setExecPage] = useState(1);
  const [execTotalPages, setExecTotalPages] = useState(1);

  const [deleteModal, setDeleteModal] = useState<{ id: string; name: string } | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    fetchWorkflows();
  }, []);

  const fetchWorkflows = async () => {
    try {
      const data = await AdminService.getWorkflows();
      const list = Array.isArray(data) ? data : (Array.isArray(data?.workflows) ? data.workflows : []);
      setWorkflows(list);
    } catch (error) {
      console.error('Failed to fetch workflows', error);
      setWorkflows([]);
    } finally {
      setLoading(false);
    }
  };

  // Close dropdown on click outside
  useEffect(() => {
    if (!openDropdown) return;
    function handleClickOutside(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setOpenDropdown(null);
      }
    }
    const timer = setTimeout(() => document.addEventListener('mousedown', handleClickOutside), 0);
    return () => {
      clearTimeout(timer);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [openDropdown]);

  const filteredWorkflows = workflows.filter(wf => {
    const matchesSearch = wf.name.toLowerCase().includes(searchTerm.toLowerCase());
    const activeVersion = wf.activeVersion;
    const status = activeVersion ? activeVersion.status : 'DRAFT';
    const wfStatus = status === 'ACTIVE' ? 'Published' :
                     status === 'DRAFT' ? 'Draft' :
                     status === 'DEPRECATED' ? 'Paused' : status;

    const matchesStatus = filterStatus === 'All Status' || wfStatus === filterStatus;
    return matchesSearch && matchesStatus;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'ACTIVE': case 'Published': return 'bg-green-500/10 text-green-400 border-green-500/20';
      case 'DRAFT': case 'Draft': return 'bg-slate-700/50 text-slate-400 border-slate-600';
      case 'DEPRECATED': case 'Paused': return 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20';
      default: return 'bg-red-500/10 text-red-400 border-red-500/20';
    }
  };

  const getDisplayStatus = (wf: any) => {
    const status = wf.activeVersion?.status || 'DRAFT';
    if (status === 'ACTIVE') return 'Published';
    if (status === 'DRAFT') return 'Draft';
    if (status === 'DEPRECATED') return 'Paused';
    return status;
  };

  // ===== ACTIONS =====

  const handleViewDetails = async (workflowId: string) => {
    setOpenDropdown(null);
    setDetailsLoading(true);
    try {
      const data = await AdminService.getWorkflowDetails(workflowId);
      setDetailsModal(data);
    } catch (error: any) {
      dispatch(addToast({ type: 'error', title: 'Error', message: error.message || 'Failed to load details' }));
    } finally {
      setDetailsLoading(false);
    }
  };

  const handleViewExecutions = async (workflowId: string, page = 1) => {
    setOpenDropdown(null);
    setExecModal(workflowId);
    setExecLoading(true);
    setExecPage(page);
    try {
      const data = await AdminService.getWorkflowExecutions(workflowId, page, 10);
      setExecutions(data.executions);
      setExecTotalPages(data.totalPages);
    } catch (error: any) {
      dispatch(addToast({ type: 'error', title: 'Error', message: error.message || 'Failed to load executions' }));
      setExecModal(null);
    } finally {
      setExecLoading(false);
    }
  };

  const handleToggleStatus = async (workflowId: string) => {
    setOpenDropdown(null);
    try {
      const result = await AdminService.toggleWorkflowStatus(workflowId);
      dispatch(addToast({ type: 'success', title: 'Success', message: result.message }));
      fetchWorkflows();
    } catch (error: any) {
      dispatch(addToast({ type: 'error', title: 'Error', message: error.message || 'Failed to toggle status' }));
    }
  };

  const handleDeleteWorkflow = async () => {
    if (!deleteModal) return;
    setDeleting(true);
    try {
      await AdminService.deleteWorkflow(deleteModal.id);
      setDeleteModal(null);
      dispatch(addToast({ type: 'success', title: 'Deleted', message: `Workflow "${deleteModal.name}" has been permanently deleted.` }));
      fetchWorkflows();
    } catch (error: any) {
      setDeleteModal(null);
      dispatch(addToast({ type: 'error', title: 'Error', message: error.message || 'Failed to delete workflow' }));
    } finally {
      setDeleting(false);
    }
  };

  const handleExport = () => {
    if (!workflows.length) return;
    const headers = ['ID', 'Name', 'Owner', 'Status', 'Version', 'Executions', 'Last Run', 'Created At'];
    const csvContent = [
      headers.join(','),
      ...workflows.map(wf => {
        const activeVersion = wf.activeVersion;
        const status = activeVersion ? activeVersion.status : 'DRAFT';
        const version = activeVersion ? `v${activeVersion.versionNumber}.0` : 'v1.0';
        return [
          wf.id,
          `"${wf.name.replace(/"/g, '""')}"`,
          wf.owner?.name || 'Unknown',
          status,
          version,
          wf.executionsCount || 0,
          wf.lastExecutedAt ? new Date(wf.lastExecutedAt).toISOString() : '',
          new Date(wf.createdAt).toISOString()
        ].join(',');
      })
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `workflows_export_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const getExecStatusIcon = (status: string) => {
    switch (status) {
      case 'COMPLETED': return <CheckCircle className="w-4 h-4 text-green-400" />;
      case 'FAILED': return <XCircle className="w-4 h-4 text-red-400" />;
      case 'RUNNING': return <PlayCircle className="w-4 h-4 text-blue-400 animate-pulse" />;
      default: return <Clock className="w-4 h-4 text-slate-400" />;
    }
  };

  return (
    <div className="space-y-6 max-w-[1600px] mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
           <h1 className="text-2xl font-bold text-white">Workflows</h1>
           <p className="text-slate-400 text-sm">Administrative overview of all system workflows for monitoring and audit purposes.</p>
        </div>
        <div className="flex gap-2">
            <button
                onClick={handleExport}
                className="px-4 py-2 bg-slate-800 text-slate-300 rounded-lg hover:bg-slate-700 transition-colors text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                disabled={loading || workflows.length === 0}
            >
                Export List
            </button>
        </div>
      </div>

      <Card className="bg-slate-900/50 border-white/5 backdrop-blur-sm overflow-visible">
        <div className="p-4 border-b border-white/5 flex flex-col sm:flex-row gap-4 justify-between">
            <div className="relative w-full sm:w-96">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <input
                    type="text"
                    placeholder="Search workflows..."
                    className="w-full bg-slate-950 border border-white/10 rounded-lg pl-10 pr-4 py-2 text-sm text-slate-200 placeholder:text-slate-600 focus:outline-none focus:border-blue-500/50"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
            </div>
            <div className="flex gap-2">
                <select
                    className="bg-slate-800 text-slate-300 text-sm rounded-lg border-r-[16px] border-transparent px-4 py-2 outline-none focus:ring-1 focus:ring-blue-500"
                    value={filterStatus}
                    onChange={(e) => setFilterStatus(e.target.value)}
                >
                    <option>All Status</option>
                    <option>Published</option>
                    <option>Draft</option>
                    <option>Paused</option>
                </select>
            </div>
        </div>

        <div className="bg-white/5">
            {loading ? (
                <div className="p-12 text-center text-slate-500">Loading workflows...</div>
            ) : workflows.length === 0 ? (
                <div className="flex flex-col items-center justify-center p-16 text-center">
                    <div className="w-16 h-16 bg-slate-800/50 rounded-2xl flex items-center justify-center mb-6 ring-1 ring-white/5">
                        <Layers className="w-8 h-8 text-slate-400" />
                    </div>
                    <h3 className="text-lg font-medium text-white mb-2">No workflows available for review</h3>
                    <p className="text-slate-400 text-sm max-w-sm mb-6 leading-relaxed">
                        This view shows all workflows created by users for monitoring and audit purposes.
                    </p>
                </div>
            ) : filteredWorkflows.length === 0 ? (
                 <div className="p-12 text-center">
                    <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-slate-800/50 mb-4 ring-1 ring-white/5">
                        <Search className="w-5 h-5 text-slate-500" />
                    </div>
                    <h3 className="text-slate-200 font-medium mb-1">No workflows match the current filters</h3>
                    <p className="text-slate-500 text-sm">Try adjusting status or search keywords</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 gap-px">
                {filteredWorkflows.map((wf) => {
                const status = getDisplayStatus(wf);
                const activeVersion = wf.activeVersion;
                const version = activeVersion ? `v${activeVersion.versionNumber}.0` : 'v1.0 (Draft)';
                const isPublished = activeVersion?.status === 'ACTIVE';
                const isPaused = activeVersion?.status === 'DEPRECATED';

                return (
                <div key={wf.id} className="bg-slate-900/50 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 group hover:bg-white/[0.02] transition-colors">
                    <div className="flex items-start sm:items-center gap-4">
                        <div className={`p-3 rounded-lg ${
                            isPublished ? 'bg-green-500/10 text-green-400' :
                            isPaused ? 'bg-yellow-500/10 text-yellow-400' :
                            'bg-slate-700/50 text-slate-400'
                        }`}>
                            <FileText className="w-6 h-6" />
                        </div>
                        <div>
                            <div className="flex items-center gap-2">
                                <h3 className="font-semibold text-slate-200">{wf.name}</h3>
                                <span className="text-xs px-2 py-0.5 rounded bg-slate-800 text-slate-400 border border-white/5">{version}</span>
                            </div>
                            <div className="flex items-center gap-4 mt-1 text-xs text-slate-500">
                                <span className="flex items-center gap-1">
                                    <UserIcon className="w-3 h-3" />
                                    {wf.owner?.name || 'Unknown'}
                                </span>
                                <span className="flex items-center gap-1">
                                    <Play className="w-3 h-3" />
                                    {wf.executionsCount || 0} Runs
                                </span>
                                <span className="flex items-center gap-1">
                                    <Clock className="w-3 h-3" />
                                    Last Run: {wf.lastExecutedAt ? new Date(wf.lastExecutedAt).toLocaleDateString() : 'Never'}
                                </span>
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-3 self-end sm:self-auto">
                        <span className={`px-2 py-1 rounded text-xs font-medium border ${getStatusColor(status)}`}>
                            {status}
                        </span>

                        {/* 3-dot Action Menu */}
                        <div className="relative" ref={openDropdown === wf.id ? dropdownRef : null}>
                            <button
                                onClick={() => setOpenDropdown(openDropdown === wf.id ? null : wf.id)}
                                className="p-2 text-slate-500 hover:text-slate-300 hover:bg-white/5 rounded-lg transition-colors"
                            >
                                <MoreHorizontal className="w-5 h-5" />
                            </button>

                            {openDropdown === wf.id && (
                                <div className="absolute right-0 top-full mt-1 w-52 bg-slate-900 border border-white/10 rounded-xl shadow-2xl shadow-black/50 z-50 overflow-hidden animate-in fade-in slide-in-from-top-1 duration-150">
                                    <button
                                        onClick={() => handleViewDetails(wf.id)}
                                        className="flex items-center gap-3 w-full px-4 py-2.5 text-sm text-slate-300 hover:bg-white/5 hover:text-white transition-colors"
                                    >
                                        <Eye className="w-4 h-4 text-blue-400" />
                                        View Details
                                    </button>
                                    <button
                                        onClick={() => handleViewExecutions(wf.id)}
                                        className="flex items-center gap-3 w-full px-4 py-2.5 text-sm text-slate-300 hover:bg-white/5 hover:text-white transition-colors"
                                    >
                                        <ListOrdered className="w-4 h-4 text-purple-400" />
                                        View Executions
                                    </button>
                                    <div className="border-t border-white/5" />
                                    {activeVersion && (
                                        <button
                                            onClick={() => handleToggleStatus(wf.id)}
                                            className="flex items-center gap-3 w-full px-4 py-2.5 text-sm text-slate-300 hover:bg-white/5 hover:text-white transition-colors"
                                        >
                                            {isPublished ? (
                                                <>
                                                    <PauseCircle className="w-4 h-4 text-yellow-400" />
                                                    Pause Workflow
                                                </>
                                            ) : (
                                                <>
                                                    <PlayCircle className="w-4 h-4 text-green-400" />
                                                    Activate Workflow
                                                </>
                                            )}
                                        </button>
                                    )}
                                    <div className="border-t border-white/5" />
                                    <button
                                        onClick={() => {
                                            setOpenDropdown(null);
                                            setDeleteModal({ id: wf.id, name: wf.name });
                                        }}
                                        className="flex items-center gap-3 w-full px-4 py-2.5 text-sm text-red-400 hover:bg-red-500/10 hover:text-red-300 transition-colors"
                                    >
                                        <Trash2 className="w-4 h-4" />
                                        Delete Workflow
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
              )})
              }
              </div>
            )}
        </div>
      </Card>

      {/* ===== VIEW DETAILS MODAL ===== */}
      <Modal
        isOpen={!!detailsModal || detailsLoading}
        onClose={() => setDetailsModal(null)}
        title="Workflow Details"
      >
        {detailsLoading ? (
          <div className="flex items-center justify-center py-8 text-slate-400">
            <div className="animate-spin w-6 h-6 border-2 border-blue-400 border-t-transparent rounded-full mr-3" />
            Loading details...
          </div>
        ) : detailsModal ? (
          <div className="space-y-5">
            {/* Basic Info */}
            <div>
              <h3 className="text-lg font-semibold text-white">{detailsModal.name}</h3>
              <p className="text-slate-400 text-sm mt-1">{detailsModal.description || 'No description'}</p>
            </div>

            {/* Info Grid */}
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-slate-800/50 rounded-lg p-3 border border-white/5">
                <p className="text-xs text-slate-500">Owner</p>
                <p className="text-sm text-slate-200 font-medium mt-0.5">{detailsModal.owner?.name || 'Unknown'}</p>
              </div>
              <div className="bg-slate-800/50 rounded-lg p-3 border border-white/5">
                <p className="text-xs text-slate-500">Current Version</p>
                <p className="text-sm text-slate-200 font-medium mt-0.5">
                  {detailsModal.activeVersion ? `v${detailsModal.activeVersion.versionNumber}.0` : 'Draft'}
                </p>
              </div>
              <div className="bg-slate-800/50 rounded-lg p-3 border border-white/5">
                <p className="text-xs text-slate-500">Nodes / Edges</p>
                <p className="text-sm text-slate-200 font-medium mt-0.5">
                  {detailsModal.stats?.nodeCount || 0} / {detailsModal.stats?.edgeCount || 0}
                </p>
              </div>
              <div className="bg-slate-800/50 rounded-lg p-3 border border-white/5">
                <p className="text-xs text-slate-500">Created</p>
                <p className="text-sm text-slate-200 font-medium mt-0.5">
                  {new Date(detailsModal.createdAt).toLocaleDateString()}
                </p>
              </div>
            </div>

            {/* Execution Stats */}
            <div>
              <h4 className="text-sm font-medium text-slate-300 mb-2">Execution Statistics</h4>
              <div className="grid grid-cols-3 gap-3">
                <div className="bg-slate-800/50 rounded-lg p-3 border border-white/5 text-center">
                  <p className="text-lg font-bold text-blue-400">{detailsModal.stats?.totalExecutions || 0}</p>
                  <p className="text-xs text-slate-500">Total</p>
                </div>
                <div className="bg-slate-800/50 rounded-lg p-3 border border-white/5 text-center">
                  <p className="text-lg font-bold text-green-400">{detailsModal.stats?.successCount || 0}</p>
                  <p className="text-xs text-slate-500">Success</p>
                </div>
                <div className="bg-slate-800/50 rounded-lg p-3 border border-white/5 text-center">
                  <p className="text-lg font-bold text-red-400">{detailsModal.stats?.failedCount || 0}</p>
                  <p className="text-xs text-slate-500">Failed</p>
                </div>
              </div>
            </div>

            {/* Version History */}
            {detailsModal.versions?.length > 0 && (
              <div>
                <h4 className="text-sm font-medium text-slate-300 mb-2">Version History</h4>
                <div className="space-y-1.5 max-h-32 overflow-y-auto">
                  {detailsModal.versions.map((v: any) => (
                    <div key={v.id} className="flex items-center justify-between px-3 py-2 bg-slate-800/30 rounded-lg text-sm">
                      <span className="text-slate-300 font-mono">v{v.versionNumber}.0</span>
                      <span className={`text-xs px-2 py-0.5 rounded border ${getStatusColor(v.status)}`}>{v.status}</span>
                      <span className="text-xs text-slate-500">{new Date(v.createdAt).toLocaleDateString()}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : null}
      </Modal>

      {/* ===== VIEW EXECUTIONS MODAL ===== */}
      <Modal
        isOpen={!!execModal}
        onClose={() => { setExecModal(null); setExecutions([]); }}
        title="Execution History"
      >
        {execLoading ? (
          <div className="flex items-center justify-center py-8 text-slate-400">
            <div className="animate-spin w-6 h-6 border-2 border-blue-400 border-t-transparent rounded-full mr-3" />
            Loading executions...
          </div>
        ) : executions.length === 0 ? (
          <div className="text-center py-8 text-slate-500">
            <Zap className="w-8 h-8 mx-auto mb-3 opacity-40" />
            <p className="text-sm">No executions found for this workflow</p>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="space-y-2 max-h-[360px] overflow-y-auto">
              {executions.map((exec: any) => (
                <div key={exec.id} className="flex items-center justify-between px-4 py-3 bg-slate-800/30 rounded-lg border border-white/5">
                  <div className="flex items-center gap-3">
                    {getExecStatusIcon(exec.status)}
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-mono text-slate-300">{exec.id.substring(0, 8)}...</span>
                        <span className={`text-xs px-1.5 py-0.5 rounded border ${getStatusColor(exec.status)}`}>{exec.status}</span>
                      </div>
                      <div className="flex items-center gap-3 text-xs text-slate-500 mt-1">
                        <span>{exec.triggerType}</span>
                        {exec.startedAt && exec.completedAt && (
                          <span>
                            {((new Date(exec.completedAt).getTime() - new Date(exec.startedAt).getTime()) / 1000).toFixed(1)}s
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  <span className="text-xs text-slate-500">
                    {new Date(exec.createdAt).toLocaleString('id-ID')}
                  </span>
                </div>
              ))}
            </div>

            {execTotalPages > 1 && (
              <div className="flex items-center justify-center gap-2 pt-2">
                <button
                  onClick={() => execModal && handleViewExecutions(execModal, execPage - 1)}
                  disabled={execPage === 1}
                  className="px-3 py-1.5 rounded-lg bg-slate-800 text-slate-300 text-xs disabled:opacity-40 hover:bg-slate-700 transition-colors"
                >
                  Previous
                </button>
                <span className="text-slate-500 text-xs">Page {execPage}/{execTotalPages}</span>
                <button
                  onClick={() => execModal && handleViewExecutions(execModal, execPage + 1)}
                  disabled={execPage === execTotalPages}
                  className="px-3 py-1.5 rounded-lg bg-slate-800 text-slate-300 text-xs disabled:opacity-40 hover:bg-slate-700 transition-colors"
                >
                  Next
                </button>
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* ===== DELETE CONFIRMATION MODAL ===== */}
      <Modal
        isOpen={!!deleteModal}
        onClose={() => setDeleteModal(null)}
        title="Delete Workflow"
      >
        <div className="flex items-start gap-3 mb-4">
          <div className="p-2 bg-red-500/10 rounded-lg flex-shrink-0">
            <AlertTriangle className="w-5 h-5 text-red-400" />
          </div>
          <div>
            <p className="text-slate-300">
              Are you sure you want to delete <span className="font-semibold text-white">{deleteModal?.name}</span>?
            </p>
            <p className="text-xs text-slate-500 mt-1">
              This will permanently remove the workflow, all its versions, and execution history. This action cannot be undone.
            </p>
          </div>
        </div>
        <div className="flex justify-end gap-3">
          <button
            onClick={() => setDeleteModal(null)}
            className="rounded-lg px-4 py-2 text-sm font-medium text-slate-300 bg-slate-800 hover:bg-slate-700 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleDeleteWorkflow}
            disabled={deleting}
            className="rounded-lg px-4 py-2 text-sm font-medium text-white bg-red-600 hover:bg-red-500 transition-colors disabled:opacity-50"
          >
            {deleting ? 'Deleting...' : 'Delete Permanently'}
          </button>
        </div>
      </Modal>


    </div>
  );
}

function UserIcon({ className }: { className?: string }) {
    return (
        <svg className={className} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
            <circle cx="12" cy="7" r="4" />
        </svg>
    )
}
