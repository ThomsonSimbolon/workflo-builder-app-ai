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

interface DashboardChartsProps {
    data: any[];
}

const USAGE_DATA = [
    { name: 'Mon', active: 4000, new: 2400 },
    { name: 'Tue', active: 3000, new: 1398 },
    { name: 'Wed', active: 2000, new: 9800 },
    { name: 'Thu', active: 2780, new: 3908 },
    { name: 'Fri', active: 1890, new: 4800 },
    { name: 'Sat', active: 2390, new: 3800 },
    { name: 'Sun', active: 3490, new: 4300 },
];

const ROLE_DATA = [
    { name: 'Admin', value: 5, color: '#3b82f6' },
    { name: 'Editor', value: 15, color: '#8b5cf6' },
    { name: 'Executor', value: 45, color: '#10b981' },
    { name: 'Viewer', value: 35, color: '#f59e0b' },
];

const EXECUTION_DATA = [
    { name: 'Success', value: 85, color: '#10b981' },
    { name: 'Failed', value: 10, color: '#ef4444' },
    { name: 'Running', value: 5, color: '#3b82f6' },
];


export function DashboardCharts() {
    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-full">
            {/* Main Area Chart */}
            <Card className="lg:col-span-2 p-6 bg-slate-900/50 border-white/5 backdrop-blur-sm min-h-[300px] flex flex-col">
                <h3 className="text-lg font-bold text-white mb-6">User Activity Trends</h3>
                <div className="flex-1 w-full min-h-[250px]">
                    <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={USAGE_DATA}>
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
            </Card>

            {/* Side Donut Charts */}
            <div className="space-y-6">
                <Card className="p-6 bg-slate-900/50 border-white/5 backdrop-blur-sm h-[calc(50%-12px)] flex flex-col">
                     <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4">Role Distribution</h3>
                     <div className="flex-1 relative">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={ROLE_DATA}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={40}
                                    outerRadius={60}
                                    paddingAngle={5}
                                    dataKey="value"
                                >
                                    {ROLE_DATA.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={entry.color} stroke="none" />
                                    ))}
                                </Pie>
                                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', borderRadius: '8px' }} />
                            </PieChart>
                        </ResponsiveContainer>
                        {/* Legend */}
                        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-center pointer-events-none">
                             <div className="text-2xl font-bold text-white">123</div>
                             <div className="text-[10px] text-slate-500 uppercase">Users</div>
                        </div>
                     </div>
                </Card>

                <Card className="p-6 bg-slate-900/50 border-white/5 backdrop-blur-sm h-[calc(50%-12px)] flex flex-col">
                     <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4">Execution Status</h3>
                     <div className="flex-1 relative">
                         <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={EXECUTION_DATA} layout="vertical" margin={{ left: -20 }}>
                                <XAxis type="number" hide />
                                <YAxis dataKey="name" type="category" stroke="#94a3b8" fontSize={10} width={60} tickLine={false} axisLine={false} />
                                <Tooltip cursor={{fill: 'transparent'}} contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b' }} />
                                <Bar dataKey="value" radius={[0, 4, 4, 0]} barSize={12}>
                                    {EXECUTION_DATA.map((entry, index) => (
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
