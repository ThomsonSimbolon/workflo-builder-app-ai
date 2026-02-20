import React from 'react';
import { useReactFlow } from 'reactflow';

interface AggregatorConfigProps {
    nodeId: string;
    data: any;
}

export const AggregatorConfig = ({ nodeId, data }: AggregatorConfigProps) => {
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
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wide">Aggregation Mode</label>
                <select
                    value={config.mode || 'array'}
                    onChange={(e) => updateConfig({ mode: e.target.value })}
                    className="w-full rounded-md border border-white/10 bg-slate-800 p-2.5 text-sm text-white focus:border-blue-500 focus:outline-none"
                >
                    <option value="array">Collect as Array</option>
                    <option value="sum">Sum (Numeric)</option>
                    <option value="count">Count Items</option>
                    <option value="concat">Flatten / Concat</option>
                </select>
            </div>
            <div className="flex flex-col gap-2">
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wide">Items Path (optional)</label>
                <input
                    type="text"
                    value={config.itemsPath || ''}
                    onChange={(e) => updateConfig({ itemsPath: e.target.value })}
                    className="w-full rounded-md border border-white/10 bg-slate-800 p-2.5 text-sm text-white focus:border-blue-500 focus:outline-none font-mono placeholder:text-slate-600"
                    placeholder="data.results"
                />
            </div>
        </div>
    );
};
