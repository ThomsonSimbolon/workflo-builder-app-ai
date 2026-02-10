'use client';

import { Card } from '@/components/ui/Card';
import { Search, Filter, Calendar, Download } from 'lucide-react';
import { useState, useEffect } from 'react';
import { AdminService } from '@/services/admin';

export default function AuditLogsPage() {
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    const fetchLogs = async () => {
        setLoading(true);
        try {
            const data = await AdminService.getAuditLogs(page, 20);
            setLogs(data.logs);
            setTotal(data.total);
        } catch (error) {
            console.error('Failed to fetch audit logs', error);
        } finally {
            setLoading(false);
        }
    };
    fetchLogs();
  }, [page]);

  return (
    <div className="space-y-6 max-w-[1600px] mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
           <h1 className="text-2xl font-bold text-white">Audit Logs</h1>
           <p className="text-slate-400 text-sm">Track system activities and security events.</p>
        </div>
        <button className="flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-sm border border-white/5">
            <Download className="w-4 h-4" />
            Export CSV
        </button>
      </div>

      <Card className="bg-slate-900/50 border-white/5 backdrop-blur-sm overflow-hidden">
        <div className="p-4 border-b border-white/5 flex flex-col md:flex-row gap-4 justify-between">
             <div className="flex gap-2 w-full md:w-auto">
                <div className="relative flex-1 md:w-80">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                    <input 
                        type="text" 
                        placeholder="Search logs..." 
                        className="w-full bg-slate-950 border border-white/10 rounded-lg pl-10 pr-4 py-2 text-sm text-slate-200 placeholder:text-slate-600 focus:outline-none focus:border-blue-500/50"
                    />
                </div>
             </div>
             <div className="flex gap-2">
                 <button className="flex items-center gap-2 px-3 py-2 bg-slate-950 border border-white/10 rounded-lg text-slate-400 text-sm hover:text-slate-200">
                     <Calendar className="w-4 h-4" />
                     <span>Date Range</span>
                 </button>
                 <button className="flex items-center gap-2 px-3 py-2 bg-slate-950 border border-white/10 rounded-lg text-slate-400 text-sm hover:text-slate-200">
                     <Filter className="w-4 h-4" />
                     <span>Filter</span>
                 </button>
             </div>
        </div>

        <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
                <thead className="bg-slate-950/50 text-slate-400 uppercase text-xs font-medium">
                    <tr>
                        <th className="px-6 py-4">Timestamp</th>
                        <th className="px-6 py-4">Action</th>
                        <th className="px-6 py-4">Actor</th>
                        <th className="px-6 py-4">Resource</th>
                        <th className="px-6 py-4">Details</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                    {loading ? (
                        <tr><td colSpan={5} className="px-6 py-8 text-center text-slate-500">Loading logs...</td></tr>
                    ) : logs.map((log) => (
                        <tr key={log.id} className="hover:bg-white/5 transition-colors">
                            <td className="px-6 py-4 font-mono text-slate-400 text-xs">
                                {new Date(log.createdAt).toLocaleString()}
                            </td>
                            <td className="px-6 py-4">
                                <span className={`inline-block px-2 py-1 rounded text-xs font-bold ${
                                    log.action.includes('FAILED') ? 'bg-red-500/10 text-red-400' :
                                    log.action.includes('DELETE') ? 'bg-orange-500/10 text-orange-400' :
                                    'bg-blue-500/10 text-blue-400'
                                }`}>
                                    {log.action}
                                </span>
                            </td>
                            <td className="px-6 py-4 text-slate-200">
                                {log.actor?.name || 'System'}
                            </td>
                            <td className="px-6 py-4 text-slate-400">
                                {log.entityType} #{log.entityId}
                            </td>
                            <td className="px-6 py-4 text-slate-500 font-mono text-xs max-w-xs truncate">
                                {JSON.stringify(log.changes || {})}
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>

        {/* Pagination Info */}
        <div className="p-4 border-t border-white/5 text-xs text-slate-500 flex justify-between items-center">
            <span>Showing {(page - 1) * 20 + 1}-{Math.min(page * 20, total)} of {total} logs</span>
            <div className="flex gap-2">
                <button 
                    disabled={page === 1}
                    onClick={() => setPage(p => p - 1)}
                    className="px-3 py-1 bg-slate-800 hover:bg-slate-700 rounded text-slate-300 disabled:opacity-50"
                >
                    Previous
                </button>
                <button 
                    disabled={page * 20 >= total}
                    onClick={() => setPage(p => p + 1)}
                    className="px-3 py-1 bg-slate-800 hover:bg-slate-700 rounded text-slate-300 disabled:opacity-50"
                >
                    Next
                </button>
            </div>
        </div>
      </Card>
    </div>
  );
}
