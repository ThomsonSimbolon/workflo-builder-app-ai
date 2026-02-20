import React from 'react';
import { useReactFlow } from 'reactflow';

interface CacheConfigProps {
    nodeId: string;
    data: any;
}

export const CacheConfig = ({ nodeId, data }: CacheConfigProps) => {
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
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wide">Operation</label>
                <select
                    value={config.operation || 'get'}
                    onChange={(e) => updateConfig({ operation: e.target.value })}
                    className="w-full rounded-md border border-white/10 bg-slate-800 p-2.5 text-sm text-white focus:border-blue-500 focus:outline-none"
                >
                    <option value="get">Get (Read)</option>
                    <option value="set">Set (Write)</option>
                    <option value="delete">Delete</option>
                </select>
            </div>
            <div className="flex flex-col gap-2">
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wide">Cache Key</label>
                <input
                    type="text"
                    value={config.key || ''}
                    onChange={(e) => updateConfig({ key: e.target.value })}
                    className="w-full rounded-md border border-white/10 bg-slate-800 p-2.5 text-sm text-white focus:border-blue-500 focus:outline-none font-mono placeholder:text-slate-600"
                    placeholder="user:profile:123"
                />
            </div>
            {config.operation === 'set' && (
                <div className="flex flex-col gap-2">
                    <label className="text-xs font-semibold text-slate-400 uppercase tracking-wide">TTL (seconds)</label>
                    <input
                        type="number"
                        value={config.ttl || 300}
                        onChange={(e) => updateConfig({ ttl: Number(e.target.value) })}
                        className="w-full rounded-md border border-white/10 bg-slate-800 p-2.5 text-sm text-white focus:border-blue-500 focus:outline-none"
                        min={1}
                    />
                </div>
            )}
        </div>
    );
};
