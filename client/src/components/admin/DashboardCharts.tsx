'use client';

import { Card } from '@/components/ui/Card';
import { 
    AreaChart, 
    Area, 
    XAxis, 
    YAxis, 
    CartesianGrid, 
    Tooltip, 
    ResponsiveContainer,
    PieChart,
    Pie,
    Cell,
    BarChart,
    Bar
} from 'recharts';
import { BarChart3, PieChart as PieChartIcon, TrendingUp } from 'lucide-react';

// ─────────────────────────────────────────────────────
// All data below is SAMPLE / PLACEHOLDER only.
// Will be replaced with API-backed data in a future phase.
// ─────────────────────────────────────────────────────

const SAMPLE_USAGE_DATA = [
    { name: 'Mon', active: 4000, new: 2400 },
    { name: 'Tue', active: 3000, new: 1398 },
    { name: 'Wed', active: 2000, new: 9800 },
    { name: 'Thu', active: 2780, new: 3908 },
    { name: 'Fri', active: 1890, new: 4800 },
    { name: 'Sat', active: 2390, new: 3800 },
    { name: 'Sun', active: 3490, new: 4300 },
];

const SAMPLE_ROLE_DATA = [
    { name: 'Admin', value: 5, color: '#3b82f6' },
    { name: 'Editor', value: 15, color: '#8b5cf6' },
    { name: 'Executor', value: 45, color: '#10b981' },
    { name: 'Viewer', value: 35, color: '#f59e0b' },
];

const SAMPLE_EXECUTION_DATA = [
    { name: 'Success', value: 85, color: '#10b981' },
    { name: 'Failed', value: 10, color: '#ef4444' },
    { name: 'Running', value: 5, color: '#3b82f6' },
];

/**
 * Reusable "Sample Data" badge overlay
 */
function SampleDataBadge() {
    return (
        <div className="absolute top-4 right-4 z-10 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-500/10 border border-amber-500/20">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
            <span className="text-[10px] font-semibold text-amber-400 uppercase tracking-wider">Sample Data</span>
        </div>
    );
}

export function DashboardCharts() {
    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-full">
            {/* Main Area Chart */}
            <Card className="lg:col-span-2 p-6 bg-slate-900/50 border-white/5 backdrop-blur-sm min-h-[300px] flex flex-col relative">
                <SampleDataBadge />
                <h3 className="text-lg font-bold text-white mb-6">User Activity Trends</h3>
                <div className="flex-1 w-full min-h-[250px] opacity-50">
                    <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={SAMPLE_USAGE_DATA}>
                            <defs>
                                <linearGradient id="colorActive" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                                </linearGradient>
                                <linearGradient id="colorNew" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3}/>
                                    <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.5} vertical={false} />
                            <XAxis dataKey="name" stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
                            <YAxis stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `${value / 1000}k`} />
                            <Tooltip 
                                contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', color: '#f8fafc' }}
                                itemStyle={{ color: '#f8fafc' }}
                            />
                            <Area type="monotone" dataKey="active" stroke="#3b82f6" fillOpacity={1} fill="url(#colorActive)" strokeWidth={2} />
                            <Area type="monotone" dataKey="new" stroke="#8b5cf6" fillOpacity={1} fill="url(#colorNew)" strokeWidth={2} />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>
                {/* Coming Soon overlay text */}
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <div className="flex flex-col items-center gap-2 opacity-60">
                        <TrendingUp className="w-8 h-8 text-slate-500" />
                        <span className="text-xs text-slate-500 font-medium">Live data coming soon</span>
                    </div>
                </div>
            </Card>

            {/* Side Charts */}
            <div className="space-y-6">
                {/* Role Distribution */}
                <Card className="p-6 bg-slate-900/50 border-white/5 backdrop-blur-sm h-[calc(50%-12px)] flex flex-col relative">
                     <SampleDataBadge />
                     <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4">Role Distribution</h3>
                     <div className="flex-1 relative opacity-50">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={SAMPLE_ROLE_DATA}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={40}
                                    outerRadius={60}
                                    paddingAngle={5}
                                    dataKey="value"
                                >
                                    {SAMPLE_ROLE_DATA.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={entry.color} stroke="none" />
                                    ))}
                                </Pie>
                                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', borderRadius: '8px' }} />
                            </PieChart>
                        </ResponsiveContainer>
                        {/* Center label */}
                        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-center pointer-events-none">
                             <PieChartIcon className="w-5 h-5 text-slate-500 mx-auto mb-1" />
                             <div className="text-[10px] text-slate-500 uppercase">Sample</div>
                        </div>
                     </div>
                </Card>

                {/* Execution Status */}
                <Card className="p-6 bg-slate-900/50 border-white/5 backdrop-blur-sm h-[calc(50%-12px)] flex flex-col relative">
                     <SampleDataBadge />
                     <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4">Execution Status</h3>
                     <div className="flex-1 relative opacity-50">
                         <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={SAMPLE_EXECUTION_DATA} layout="vertical" margin={{ left: -20 }}>
                                <XAxis type="number" hide />
                                <YAxis dataKey="name" type="category" stroke="#94a3b8" fontSize={10} width={60} tickLine={false} axisLine={false} />
                                <Tooltip cursor={{fill: 'transparent'}} contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b' }} />
                                <Bar dataKey="value" radius={[0, 4, 4, 0]} barSize={12}>
                                    {SAMPLE_EXECUTION_DATA.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={entry.color} />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                     </div>
                </Card>
            </div>
        </div>
    );
}
