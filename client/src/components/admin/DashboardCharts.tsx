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

// ── Color palettes ──
const ROLE_COLORS: Record<string, string> = {
    ADMIN: '#3b82f6',
    EDITOR: '#8b5cf6',
    EXECUTOR: '#10b981',
    VIEWER: '#f59e0b',
};

const STATUS_COLORS: Record<string, string> = {
    COMPLETED: '#10b981',
    FAILED: '#ef4444',
    RUNNING: '#3b82f6',
    PENDING: '#f59e0b',
};

interface DashboardChartsProps {
    executionTrend?: { date: string; day: string; completed: number; failed: number; total: number }[];
    roleDistribution?: { role: string; count: string | number }[];
    statusDistribution?: { status: string; count: string | number }[];
}

export function DashboardCharts({ executionTrend = [], roleDistribution = [], statusDistribution = [] }: DashboardChartsProps) {
    // Transform role data for PieChart
    const roleData = roleDistribution.map(r => ({
        name: r.role,
        value: parseInt(String(r.count)),
        color: ROLE_COLORS[r.role] || '#64748b'
    }));

    // Transform status data for BarChart
    const statusData = statusDistribution.map(s => ({
        name: s.status,
        value: parseInt(String(s.count)),
        color: STATUS_COLORS[s.status] || '#64748b'
    }));

    const totalUsers = roleData.reduce((sum, r) => sum + r.value, 0);

    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-full">
            {/* Main Area Chart — Execution Trend (7 days) */}
            <Card className="lg:col-span-2 p-6 bg-slate-900/50 border-white/5 backdrop-blur-sm min-h-[300px] flex flex-col relative">
                <h3 className="text-lg font-bold text-white mb-6">Execution Trend (7 Days)</h3>
                <div className="flex-1 w-full min-h-[250px]">
                    {executionTrend.length > 0 ? (
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={executionTrend}>
                                <defs>
                                    <linearGradient id="colorCompleted" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                                        <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                                    </linearGradient>
                                    <linearGradient id="colorFailed" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3}/>
                                        <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.5} vertical={false} />
                                <XAxis dataKey="day" stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
                                <YAxis stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} allowDecimals={false} />
                                <Tooltip 
                                    contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', color: '#f8fafc', borderRadius: '8px' }}
                                    itemStyle={{ color: '#f8fafc' }}
                                    labelFormatter={(label) => `Day: ${label}`}
                                />
                                <Area type="monotone" dataKey="completed" name="Completed" stroke="#10b981" fillOpacity={1} fill="url(#colorCompleted)" strokeWidth={2} />
                                <Area type="monotone" dataKey="failed" name="Failed" stroke="#ef4444" fillOpacity={1} fill="url(#colorFailed)" strokeWidth={2} />
                            </AreaChart>
                        </ResponsiveContainer>
                    ) : (
                        <div className="flex items-center justify-center h-full text-slate-500 text-sm">
                            No execution data available
                        </div>
                    )}
                </div>
            </Card>

            {/* Side Charts */}
            <div className="space-y-6">
                {/* Role Distribution (Pie) */}
                <Card className="p-6 bg-slate-900/50 border-white/5 backdrop-blur-sm h-[calc(50%-12px)] flex flex-col relative">
                     <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4">Role Distribution</h3>
                     <div className="flex-1 relative">
                        {roleData.length > 0 ? (
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={roleData}
                                        cx="50%"
                                        cy="50%"
                                        innerRadius={40}
                                        outerRadius={60}
                                        paddingAngle={5}
                                        dataKey="value"
                                    >
                                        {roleData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={entry.color} stroke="none" />
                                        ))}
                                    </Pie>
                                    <Tooltip 
                                        contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', borderRadius: '8px' }} 
                                        formatter={(value: any, name: any) => [`${value} users`, name]}
                                    />
                                </PieChart>
                            </ResponsiveContainer>
                        ) : (
                            <div className="flex items-center justify-center h-full text-slate-500 text-sm">
                                No user data
                            </div>
                        )}
                        {/* Center label */}
                        {totalUsers > 0 && (
                            <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-center pointer-events-none">
                                <div className="text-lg font-bold text-white">{totalUsers}</div>
                                <div className="text-[10px] text-slate-400 uppercase">Users</div>
                            </div>
                        )}
                     </div>
                </Card>

                {/* Execution Status (Bar) */}
                <Card className="p-6 bg-slate-900/50 border-white/5 backdrop-blur-sm h-[calc(50%-12px)] flex flex-col relative">
                     <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4">Execution Status</h3>
                     <div className="flex-1 relative">
                        {statusData.length > 0 ? (
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={statusData} layout="vertical" margin={{ left: -20 }}>
                                    <XAxis type="number" hide />
                                    <YAxis dataKey="name" type="category" stroke="#94a3b8" fontSize={10} width={80} tickLine={false} axisLine={false} />
                                    <Tooltip cursor={{fill: 'transparent'}} contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', borderRadius: '8px' }} />
                                    <Bar dataKey="value" radius={[0, 4, 4, 0]} barSize={12}>
                                        {statusData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={entry.color} />
                                        ))}
                                    </Bar>
                                </BarChart>
                            </ResponsiveContainer>
                        ) : (
                            <div className="flex items-center justify-center h-full text-slate-500 text-sm">
                                No execution data
                            </div>
                        )}
                     </div>
                </Card>
            </div>
        </div>
    );
}
