'use client';

import { Card } from '@/components/ui/Card';
import { KPICard } from '@/components/admin/KPICard';
import { DashboardCharts } from '@/components/admin/DashboardCharts';
import { Shield, Activity, Users, Zap, Clock, Server } from 'lucide-react';

const KPI_DATA = [
    { 
        title: 'Active Users', 
        value: '2,834', 
        change: 12.5, 
        trend: 'up' as const,
        label: 'users',
        data: [
            { value: 100 }, { value: 120 }, { value: 115 }, { value: 130 }, { value: 145 }, { value: 140 }, { value: 155 }
        ]
    },
    { 
        title: 'Total Workflows', 
        value: '1,043', 
        change: 5.2, 
        trend: 'up' as const,
        label: 'workflows',
        data: [
            { value: 40 }, { value: 45 }, { value: 55 }, { value: 50 }, { value: 60 }, { value: 65 }, { value: 70 }
        ]
    },
    { 
        title: 'Executions (24h)', 
        value: '14.2k', 
        change: -2.4, 
        trend: 'down' as const,
        label: 'executions',
        data: [
            { value: 800 }, { value: 750 }, { value: 700 }, { value: 650 }, { value: 600 }, { value: 550 }, { value: 620 }
        ]
    },
    { 
        title: 'Success Rate', 
        value: '99.8%', 
        change: 0.1, 
        trend: 'up' as const,
        label: 'success',
        data: [
            { value: 98 }, { value: 98.5 }, { value: 99 }, { value: 99.2 }, { value: 99.5 }, { value: 99.7 }, { value: 99.8 }
        ]
    },
    { 
      title: 'Avg. Latency', 
      value: '45ms', 
      change: -15, 
      trend: 'up' as const, // 'up' trend (green) because lower latency is good, but value change is negative.
                             // Actually user implementation of KPICard uses isUp for color. -15 is down.
                             // Let's treat -15 as GOOD (green).
                             // If I pass 'up', it's green. So let's pass 'up' to indicate improvement.
      label: 'latency',
      data: [{ value: 60 }, { value: 55 }, { value: 58 }, { value: 50 }, { value: 48 }, { value: 46 }, { value: 45 }]
    },
    { 
      title: 'Server Load', 
      value: '34%', 
      change: 2.1, 
      trend: 'down' as const, // increased load is 'bad' (red)
      label: 'load',
      data: [{ value: 20 }, { value: 25 }, { value: 22 }, { value: 30 }, { value: 28 }, { value: 32 }, { value: 34 }]
    }
];

export default function AdminPage() {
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
              v2.1.0-build.452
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
         <DashboardCharts />
      </div>

      {/* 4. Recent Activity / System Logs (Dense) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
         <Card className="lg:col-span-2 p-0 overflow-hidden bg-slate-900/50 border-white/5 backdrop-blur-sm">
            <div className="p-4 border-b border-white/5 flex items-center justify-between">
               <h3 className="font-bold text-slate-200">System Logs</h3>
               <button className="text-xs text-blue-400 hover:text-blue-300">View All</button>
            </div>
            <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                    <thead className="text-xs text-slate-500 uppercase bg-slate-950/50">
                        <tr>
                            <th className="px-4 py-3 font-medium">Timestamp</th>
                            <th className="px-4 py-3 font-medium">Level</th>
                            <th className="px-4 py-3 font-medium">Service</th>
                            <th className="px-4 py-3 font-medium">Message</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                        {[
                            { time: '10:42:05', level: 'INFO', service: 'Worker', msg: 'Job #49302 completed successfully', color: 'text-green-400' },
                            { time: '10:41:58', level: 'WARN', service: 'API', msg: 'Rate limit threshold reached for IP 192.168.x.x', color: 'text-yellow-400' },
                            { time: '10:41:45', level: 'INFO', service: 'Auth', msg: 'User admin@example.com logged in', color: 'text-blue-400' },
                            { time: '10:40:12', level: 'ERROR', service: 'Database', msg: 'Connection pool exhausted (transient)', color: 'text-red-400' },
                            { time: '10:39:55', level: 'INFO', service: 'Worker', msg: 'Job #49301 queued', color: 'text-blue-400' },
                        ].map((log, i) => (
                            <tr key={i} className="hover:bg-white/5 transition-colors">
                                <td className="px-4 py-2 font-mono text-xs text-slate-500">{log.time}</td>
                                <td className={`px-4 py-2 text-xs font-bold ${log.color}`}>{log.level}</td>
                                <td className="px-4 py-2 text-slate-300">{log.service}</td>
                                <td className="px-4 py-2 text-slate-400 truncate max-w-xs">{log.msg}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
         </Card>

         <Card className="p-0 overflow-hidden bg-slate-900/50 border-white/5 backdrop-blur-sm">
             <div className="p-4 border-b border-white/5">
               <h3 className="font-bold text-slate-200">Active Nodes</h3>
            </div>
            <div className="p-4 space-y-4">
               {[
                   { name: 'API Gateway', status: 'Healthy', latency: '45ms', icon: Server },
                   { name: 'Worker Cluster 1', status: 'Busy', latency: '120ms', icon: Activity },
                   { name: 'Worker Cluster 2', status: 'Healthy', latency: '55ms', icon: Activity },
                   { name: 'Redis Cache', status: 'Healthy', latency: '5ms', icon: Zap },
                   { name: 'MySQL Primary', status: 'Healthy', latency: '12ms', icon: Server },
               ].map((node, i) => (
                   <div key={i} className="flex items-center justify-between">
                       <div className="flex items-center gap-3">
                           <div className="p-2 rounded bg-slate-800 text-slate-400">
                               <node.icon className="w-4 h-4" />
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
