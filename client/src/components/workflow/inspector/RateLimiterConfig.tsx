import React from 'react';
import { useReactFlow } from 'reactflow';

interface RateLimiterConfigProps {
    nodeId: string;
    data: any;
}

export const RateLimiterConfig = ({ nodeId, data }: RateLimiterConfigProps) => {
    const { setNodes } = useReactFlow();
    const config = data.config || {};

    const updateConfig = (newConfig: any) => {
        setNodes((nds) => nds.map((n) => {
            if (n.id === nodeId) {
                return { ...n, data: { ...n.data, config: { ...n.data.config, ...newConfig } } };
            }
            return n;
        }));
    };

    return (
        <div className="flex flex-col gap-5">
            <div className="flex flex-col gap-2">
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wide">Max Requests</label>
                <input
                    type="number"
                    value={config.maxRequests || 10}
                    onChange={(e) => updateConfig({ maxRequests: Number(e.target.value) })}
                    className="w-full rounded-md border border-white/10 bg-slate-800 p-2.5 text-sm text-white focus:border-blue-500 focus:outline-none"
                    min={1}
                    max={10000}
                />
            </div>
            <div className="flex flex-col gap-2">
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wide">Window (milliseconds)</label>
                <input
                    type="number"
                    value={config.windowMs || 1000}
                    onChange={(e) => updateConfig({ windowMs: Number(e.target.value) })}
                    className="w-full rounded-md border border-white/10 bg-slate-800 p-2.5 text-sm text-white focus:border-blue-500 focus:outline-none"
                    min={100}
                    step={100}
                />
            </div>
            <div className="text-xs text-slate-500 p-2 border border-dashed border-white/10 rounded">
                ⚡ Allow up to <span className="text-amber-400 font-mono">{config.maxRequests || 10}</span> requests per <span className="text-amber-400 font-mono">{((config.windowMs || 1000) / 1000).toFixed(1)}s</span> window. Exceeding requests will be throttled.
            </div>
        </div>
    );
};
