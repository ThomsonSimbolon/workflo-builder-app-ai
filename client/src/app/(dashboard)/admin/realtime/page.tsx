'use client';

import { Card } from '@/components/ui/Card';
import { Activity, Zap, Server, Clock, CheckCircle, XCircle } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const LIVE_DATA = Array.from({ length: 20 }, (_, i) => ({
  time: `${10 + Math.floor(i / 60)}:${(i % 60).toString().padStart(2, '0')}:${(Math.floor(Math.random() * 60)).toString().padStart(2, '0')}`,
  execs: Math.floor(Math.random() * 50) + 20,
  errors: Math.floor(Math.random() * 5),
}));

const EXECUTIONS = [
    { id: 'exec_8fa92b', workflow: 'User Onboarding', status: 'completed', time: '2s ago', duration: '120ms' },
    { id: 'exec_7c21ad', workflow: 'Data Sync', status: 'running', time: '5s ago', duration: '---' },
    { id: 'exec_3b11cf', workflow: 'Email Burst', status: 'completed', time: '12s ago', duration: '450ms' },
    { id: 'exec_9a00de', workflow: 'Payment Process', status: 'failed', time: '24s ago', duration: '890ms' },
    { id: 'exec_1d44ef', workflow: 'Report Gen', status: 'completed', time: '30s ago', duration: '2.1s' },
];

export default function RealtimePage() {
  return (
    <div className="space-y-6 max-w-[1600px] mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
           <h1 className="text-2xl font-bold text-white">Real-time Monitoring</h1>
           <p className="text-slate-400 text-sm">Live system performance and execution tracking.</p>
        </div>
        <div className="flex items-center gap-2">
           <span className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-green-500/10 text-green-400 text-xs font-medium border border-green-500/20">
              <Activity className="w-4 h-4 animate-pulse" />
              Live Stream Active
           </span>
        </div>
      </div>

      {/* Live Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card className="bg-slate-900/50 border-white/5 p-4 flex items-center justify-between">
              <div>
                  <div className="text-slate-400 text-sm font-medium">Active Executions</div>
                  <div className="text-2xl font-bold text-white mt-1">42</div>
              </div>
              <div className="p-3 rounded-lg bg-blue-500/10 text-blue-400">
                  <Zap className="w-6 h-6" />
              </div>
          </Card>
          <Card className="bg-slate-900/50 border-white/5 p-4 flex items-center justify-between">
              <div>
                  <div className="text-slate-400 text-sm font-medium">Throughput</div>
                  <div className="text-2xl font-bold text-white mt-1">1,205 <span className="text-sm font-normal text-slate-500">/min</span></div>
              </div>
              <div className="p-3 rounded-lg bg-green-500/10 text-green-400">
                  <Activity className="w-6 h-6" />
              </div>
          </Card>
          <Card className="bg-slate-900/50 border-white/5 p-4 flex items-center justify-between">
              <div>
                  <div className="text-slate-400 text-sm font-medium">Avg Latency</div>
                  <div className="text-2xl font-bold text-white mt-1">45ms</div>
              </div>
              <div className="p-3 rounded-lg bg-yellow-500/10 text-yellow-400">
                  <Clock className="w-6 h-6" />
              </div>
          </Card>
          <Card className="bg-slate-900/50 border-white/5 p-4 flex items-center justify-between">
              <div>
                  <div className="text-slate-400 text-sm font-medium">Error Rate</div>
                  <div className="text-2xl font-bold text-white mt-1">0.12%</div>
              </div>
              <div className="p-3 rounded-lg bg-red-500/10 text-red-400">
                  <Server className="w-6 h-6" />
              </div>
          </Card>
      </div>

      {/* Main Chart */}
      <Card className="p-6 bg-slate-900/50 border-white/5 backdrop-blur-sm">
          <h3 className="font-bold text-slate-200 mb-6">Traffic Volume (Last 30 mins)</h3>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={LIVE_DATA}>
                    <defs>
                        <linearGradient id="colorExecs" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                            <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                        </linearGradient>
                        <linearGradient id="colorErrors" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3}/>
                            <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
                        </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" vertical={false} />
                    <XAxis dataKey="time" stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
                    <YAxis stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
                    <Tooltip 
                        contentStyle={{ backgroundColor: '#0f172a', borderColor: 'rgba(255,255,255,0.1)', color: '#f1f5f9' }}
                        itemStyle={{ color: '#f1f5f9' }}
                    />
                    <Area type="monotone" dataKey="execs" stroke="#3b82f6" strokeWidth={2} fillOpacity={1} fill="url(#colorExecs)" />
                    <Area type="monotone" dataKey="errors" stroke="#ef4444" strokeWidth={2} fillOpacity={1} fill="url(#colorErrors)" />
                </AreaChart>
            </ResponsiveContainer>
          </div>
      </Card>

      {/* Live Stream */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="p-0 overflow-hidden bg-slate-900/50 border-white/5 backdrop-blur-sm">
            <div className="p-4 border-b border-white/5 flex items-center justify-between">
                <h3 className="font-bold text-slate-200">Live Execution Stream</h3>
                <span className="text-xs text-blue-400 font-mono">Syncing...</span>
            </div>
            <div className="divide-y divide-white/5">
                {EXECUTIONS.map((exec) => (
                    <div key={exec.id} className="p-4 flex items-center justify-between hover:bg-white/5 transition-colors">
                        <div className="flex items-center gap-3">
                            {exec.status === 'completed' && <CheckCircle className="w-4 h-4 text-green-400" />}
                            {exec.status === 'failed' && <XCircle className="w-4 h-4 text-red-400" />}
                            {exec.status === 'running' && <Activity className="w-4 h-4 text-blue-400 animate-spin" />}
                            <div>
                                <div className="text-sm font-medium text-slate-200">{exec.workflow}</div>
                                <div className="text-xs text-slate-500 font-mono">{exec.id}</div>
                            </div>
                        </div>
                        <div className="text-right">
                             <div className={`text-sm font-medium ${exec.status === 'completed' ? 'text-green-400' : exec.status === 'failed' ? 'text-red-400' : 'text-blue-400'}`}>
                                {exec.status.charAt(0).toUpperCase() + exec.status.slice(1)}
                             </div>
                             <div className="text-xs text-slate-500">{exec.duration}</div>
                        </div>
                    </div>
                ))}
            </div>
          </Card>

          <Card className="p-0 overflow-hidden bg-slate-900/50 border-white/5 backdrop-blur-sm">
             <div className="p-4 border-b border-white/5">
                <h3 className="font-bold text-slate-200">Worker Nodes Status</h3>
             </div>
             <div className="p-4 space-y-4">
                {[
                    { id: 'worker-01', ip: '10.0.0.4', load: 45, status: 'Online' },
                    { id: 'worker-02', ip: '10.0.0.5', load: 82, status: 'Busy' },
                    { id: 'worker-03', ip: '10.0.0.6', load: 12, status: 'Idle' },
                ].map((worker) => (
                    <div key={worker.id} className="flex items-center justify-between">
                         <div>
                             <div className="text-sm font-medium text-slate-200">{worker.id}</div>
                             <div className="text-xs text-slate-500">{worker.ip}</div>
                         </div>
                         <div className="flex items-center gap-4">
                             <div className="w-24 h-2 bg-slate-800 rounded-full overflow-hidden">
                                 <div 
                                    className={`h-full rounded-full ${worker.load > 80 ? 'bg-red-500' : worker.load > 40 ? 'bg-blue-500' : 'bg-green-500'}`} 
                                    style={{ width: `${worker.load}%` }}
                                 />
                             </div>
                             <span className="text-xs font-mono text-slate-400 w-8 text-right">{worker.load}%</span>
                         </div>
                    </div>
                ))}
             </div>
          </Card>
      </div>
    </div>
  );
}
