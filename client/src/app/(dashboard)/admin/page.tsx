'use client';

import Link from 'next/link';
import { Card } from '@/components/ui/Card';
import { KPICard } from '@/components/admin/KPICard';
import { DashboardCharts } from '@/components/admin/DashboardCharts';
import { Shield, Activity, Users, Zap, Clock, Server } from 'lucide-react';
import { useEffect, useState } from 'react';
import { AdminService } from '@/services/admin';

export default function AdminPage() {
  const [stats, setStats] = useState<any>(null);
  const [health, setHealth] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statsData, healthData] = await Promise.all([
            AdminService.getDashboardStats(),
            AdminService.getSystemHealth()
        ]);
        setStats(statsData);
        setHealth(healthData);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) {
      return <div className="p-8 text-center text-slate-400">Loading dashboard...</div>;
  }

  if (error) {
      return <div className="p-8 text-center text-red-400">Error: {error}</div>;
  }

  // ── Compute KPI deltas ──
  // Executions delta: compare 24h count to the previous 24h window
  const exec24h = stats?.executionsCount24h || 0;
  const exec48h = stats?.executionsCount48h || 0;
  const execPrev24h = exec48h - exec24h; // executions in the 24-48h ago window
  const execDelta = execPrev24h > 0 ? Math.round(((exec24h - execPrev24h) / execPrev24h) * 100) : (exec24h > 0 ? 100 : 0);

  // Generate sparkline data from execution trend
  const trendSparkline = (stats?.executionTrend || []).map((d: any) => ({ value: d.total }));
  const completedSparkline = (stats?.executionTrend || []).map((d: any) => ({ value: d.completed }));

  const KPI_DATA = [
    { 
        title: 'Active Users', 
        value: stats?.usersCount?.toLocaleString() || '0', 
        change: 0,
        trend: 'up' as const,
        label: 'users',
        data: [] as { value: number }[]
    },
    { 
        title: 'Total Workflows', 
        value: stats?.workflowsCount?.toLocaleString() || '0', 
        change: 0, 
        trend: 'up' as const,
        label: 'workflows',
        data: [] as { value: number }[]
    },
    { 
        title: 'Executions (24h)', 
        value: stats?.executionsCount24h?.toLocaleString() || '0', 
        change: Math.abs(execDelta),
        trend: (execDelta >= 0 ? 'up' : 'down') as 'up' | 'down',
        label: 'executions',
        data: trendSparkline
    },
    { 
        title: 'Success Rate', 
        value: `${stats?.successRate || 0}%`, 
        change: 0, 
        trend: 'up' as const,
        label: 'success',
        data: completedSparkline
    },
    { 
      title: 'Avg. Latency', 
      value: `${stats?.avgLatencyMs || 0}ms`, 
      change: 0, 
      trend: 'down' as const,
      label: 'latency',
      data: [] as { value: number }[]
    },
    { 
      title: 'Active Nodes', 
      value: `${stats?.activeNodes || 0}`, 
      change: 0, 
      trend: 'up' as const,
      label: 'nodes',
      data: [] as { value: number }[]
    }
  ];

  return (
    <div className="space-y-6 max-w-[1600px] mx-auto">
      {/* 1. Header Section */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
           <h1 className="text-2xl font-bold text-white">Dashboard Overview</h1>
           <p className="text-slate-400 text-sm">Real-time insight into system performance.</p>
        </div>
        <div className="flex items-center gap-2">
           <span className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-green-500/10 text-green-400 text-xs font-medium border border-green-500/20">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
              </span>
              System Operational
           </span>
           <span className="text-xs text-slate-500 font-mono">
              Live
           </span>
        </div>
      </div>

      {/* 2. KPI Grid (4-6 cols) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
         {KPI_DATA.map((kpi, idx) => (
            <KPICard key={idx} {...kpi} />
         ))}
      </div>

      {/* 3. Charts Section */}
      <div className="min-h-[400px] h-auto lg:h-[400px]">
         <DashboardCharts 
           executionTrend={stats?.executionTrend}
           roleDistribution={stats?.roleDistribution}
           statusDistribution={stats?.statusDistribution}
         />
      </div>

      {/* 4. Recent Activity / System Logs (Dense) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
         <Card className="lg:col-span-2 p-0 overflow-hidden bg-slate-900/50 border-white/5 backdrop-blur-sm">
            <div className="p-4 border-b border-white/5 flex items-center justify-between">
               <h3 className="font-bold text-slate-200">Recent Audit Logs</h3>
                <Link href="/admin/audit-logs" className="text-xs text-blue-400 hover:text-blue-300 transition-colors">View All →</Link>
            </div>
            <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                    <thead className="text-xs text-slate-500 uppercase bg-slate-950/50">
                        <tr>
                            <th className="px-4 py-3 font-medium">Timestamp</th>
                            <th className="px-4 py-3 font-medium">Actor</th>
                            <th className="px-4 py-3 font-medium">Action</th>
                            <th className="px-4 py-3 font-medium">Entity</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                        {stats?.recentLogs?.map((log: any, i: number) => (
                            <tr key={i} className="hover:bg-white/5 transition-colors">
                                <td className="px-4 py-2 font-mono text-xs text-slate-500">
                                    {new Date(log.createdAt).toLocaleTimeString()}
                                </td>
                                <td className="px-4 py-2 text-xs font-medium text-slate-300">
                                    {log.actor?.name || 'System'}
                                </td>
                                <td className="px-4 py-2 text-slate-300">{log.action}</td>
                                <td className="px-4 py-2 text-slate-400 truncate max-w-xs">{log.entityType} #{log.entityId}</td>
                            </tr>
                        ))}
                        {(!stats?.recentLogs || stats.recentLogs.length === 0) && (
                            <tr>
                                <td colSpan={4} className="px-4 py-8 text-center text-slate-500">No recent logs</td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
         </Card>

         <Card className="p-0 overflow-hidden bg-slate-900/50 border-white/5 backdrop-blur-sm">
             <div className="p-4 border-b border-white/5">
               <h3 className="font-bold text-slate-200">System Health</h3>
            </div>
            <div className="p-4 space-y-4">
               {health?.services?.map((node: any, i: number) => (
                   <div key={i} className="flex items-center justify-between">
                       <div className="flex items-center gap-3">
                           <div className="p-2 rounded bg-slate-800 text-slate-400">
                               {node.type === 'Database' ? <Server className="w-4 h-4" /> :
                                node.type === 'Cache' ? <Zap className="w-4 h-4" /> :
                                node.type === 'Worker' ? <Activity className="w-4 h-4" /> :
                                <Server className="w-4 h-4" />}
                           </div>
                           <div>
                               <div className="text-sm font-medium text-slate-200">{node.name}</div>
                               <div className="text-xs text-slate-500">{node.latency} latency</div>
                           </div>
                       </div>
                       <div className={`text-xs px-2 py-1 rounded-full border ${node.status === 'Healthy' ? 'bg-green-500/10 text-green-400 border-green-500/20' : 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20'}`}>
                           {node.status}
                       </div>
                   </div>
               ))}
            </div>
         </Card>
      </div>
    </div>
  );
}
