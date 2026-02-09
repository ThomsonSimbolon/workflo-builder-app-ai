'use client';

import { Card } from '@/components/ui/Card';
import { AreaChart, Area, ResponsiveContainer } from 'recharts';
import { ArrowUpRight, ArrowDownRight } from 'lucide-react';

interface KPICardProps {
    title: string;
    value: string;
    change: number;
    trend: 'up' | 'down';
    data: { value: number }[];
    label: string;
}

export function KPICard({ title, value, change, trend, data, label }: KPICardProps) {
    const isUp = trend === 'up';
    const color = isUp ? '#10b981' : '#ef4444'; // green-500 : red-500

    return (
        <Card className="p-5 flex flex-col justify-between h-32 relative overflow-hidden group hover:border-blue-500/30 transition-all bg-slate-900/50 backdrop-blur-sm">
            <div className="flex justify-between items-start z-10">
                <div>
                    <h3 className="text-slate-400 text-xs font-medium uppercase tracking-wider">{title}</h3>
                    <div className="text-2xl font-bold text-white mt-1">{value}</div>
                </div>
                <div className={`flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-full ${isUp ? 'bg-green-500/10 text-green-400' : 'bg-red-500/10 text-red-400'}`}>
                   {isUp ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                   {Math.abs(change)}%
                </div>
            </div>
            
            <div className="absolute bottom-0 left-0 right-0 h-16 opacity-30 group-hover:opacity-50 transition-opacity">
                <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={data}>
                        <defs>
                            <linearGradient id={`gradient-${label}`} x1="0" y1="0" x2="0" y2="1">
                                <stop offset="0%" stopColor={color} stopOpacity={0.4}/>
                                <stop offset="100%" stopColor={color} stopOpacity={0}/>
                            </linearGradient>
                        </defs>
                        <Area 
                            type="monotone" 
                            dataKey="value" 
                            stroke={color} 
                            strokeWidth={2} 
                            fill={`url(#gradient-${label})`} 
                        />
                    </AreaChart>
                </ResponsiveContainer>
            </div>
        </Card>
    );
}
