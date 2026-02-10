'use client';

import { Card } from '@/components/ui/Card';
import { Search, Filter, Play, MoreHorizontal, FileText, Calendar, Clock, Layers } from 'lucide-react';
import { useState, useEffect } from 'react';
import { AdminService } from '@/services/admin';
import { Workflow } from '@/types/workflow';

export default function WorkflowsPage() {
  const [workflows, setWorkflows] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('All Status');

  useEffect(() => {
    const fetchWorkflows = async () => {
        try {
            const data = await AdminService.getWorkflows();
            setWorkflows(data);
        } catch (error) {
            console.error('Failed to fetch workflows', error);
        } finally {
            setLoading(false);
        }
    };
    fetchWorkflows();
  }, []);

  const filteredWorkflows = workflows.filter(wf => {
      const matchesSearch = wf.name.toLowerCase().includes(searchTerm.toLowerCase());
      const activeVersion = wf.activeVersion;
      const status = activeVersion ? activeVersion.status : 'DRAFT'; // Default to Draft if no active version
      // Backend might return simplified structure, let's adapt:
      const wfStatus = status === 'ACTIVE' ? 'Published' : 
                       status === 'DRAFT' ? 'Draft' : 
                       status === 'DEPRECATED' ? 'Archived' : status;
      
      const matchesStatus = filterStatus === 'All Status' || wfStatus === filterStatus;
      return matchesSearch && matchesStatus;
  });

  const getStatusColor = (status: string) => {
      switch (status) {
          case 'ACTIVE': return 'bg-green-500/10 text-green-400 border-green-500/20';
          case 'Published': return 'bg-green-500/10 text-green-400 border-green-500/20';
          case 'DRAFT': return 'bg-slate-700/50 text-slate-400 border-slate-600';
          case 'Draft': return 'bg-slate-700/50 text-slate-400 border-slate-600';
          case 'PAUSED': return 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20';
          default: return 'bg-red-500/10 text-red-400 border-red-500/20';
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
          `"${wf.name.replace(/"/g, '""')}"`, // Escape quotes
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
                title={workflows.length === 0 ? "No workflows available to export" : "Export workflow list as CSV"}
            >
                Export List
            </button>
        </div>
      </div>

      <Card className="bg-slate-900/50 border-white/5 backdrop-blur-sm overflow-hidden">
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
                        No workflows have been created in the system yet.
                    </p>
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20">
                        <span className="w-1.5 h-1.5 rounded-full bg-blue-400"></span>
                        <span className="text-xs font-medium text-blue-400">Admin view — read-only</span>
                    </div>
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
                const activeVersion = wf.activeVersion;
                const status = activeVersion ? 'Published' : 'Draft'; // Simplified mapping
                const version = activeVersion ? `v${activeVersion.versionNumber}.0` : 'v1.0 (Draft)';

                return (
                <div key={wf.id} className="bg-slate-900/50 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 group hover:bg-white/[0.02] transition-colors">
                    <div className="flex items-start sm:items-center gap-4">
                        <div className={`p-3 rounded-lg ${
                            status === 'Published' ? 'bg-green-500/10 text-green-400' : 'bg-slate-700/50 text-slate-400'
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

                    <div className="flex items-center gap-4 self-end sm:self-auto">
                        <span className={`px-2 py-1 rounded text-xs font-medium border ${getStatusColor(status)}`}>
                            {status}
                        </span>
                        <button className="p-2 text-slate-500 hover:text-slate-300 hover:bg-white/5 rounded-lg">
                            <MoreHorizontal className="w-5 h-5" />
                        </button>
                    </div>
                </div>
            )})}
            </div>
            )}
        </div>
      </Card>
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
