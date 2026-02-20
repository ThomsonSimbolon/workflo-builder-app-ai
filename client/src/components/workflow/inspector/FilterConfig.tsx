import React from 'react';
import { useReactFlow } from 'reactflow';

interface FilterConfigProps {
    nodeId: string;
    data: any;
}

export const FilterConfig = ({ nodeId, data }: FilterConfigProps) => {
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
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wide">Items Path</label>
                <input
                    type="text"
                    value={config.itemsPath || ''}
                    onChange={(e) => updateConfig({ itemsPath: e.target.value })}
                    className="w-full rounded-md border border-white/10 bg-slate-800 p-2.5 text-sm text-white focus:border-blue-500 focus:outline-none font-mono placeholder:text-slate-600"
                    placeholder="data.users"
                />
                <div className="text-[10px] text-slate-500">Dot-notation path to the array to filter.</div>
            </div>
            <div className="flex flex-col gap-2">
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wide">Filter Field</label>
                <input
                    type="text"
                    value={config.field || ''}
                    onChange={(e) => updateConfig({ field: e.target.value })}
                    className="w-full rounded-md border border-white/10 bg-slate-800 p-2.5 text-sm text-white focus:border-blue-500 focus:outline-none font-mono placeholder:text-slate-600"
                    placeholder="status"
                />
            </div>
            <div className="flex flex-col gap-2">
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wide">Operator</label>
                <select
                    value={config.operator || '=='}
                    onChange={(e) => updateConfig({ operator: e.target.value })}
                    className="w-full rounded-md border border-white/10 bg-slate-800 p-2.5 text-sm text-white focus:border-blue-500 focus:outline-none"
                >
                    <option value="==">Equals (==)</option>
                    <option value="!=">Not Equals (!=)</option>
                    <option value=">">Greater Than (&gt;)</option>
                    <option value="<">Less Than (&lt;)</option>
                    <option value="contains">Contains</option>
                    <option value="exists">Exists</option>
                </select>
            </div>
            <div className="flex flex-col gap-2">
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wide">Compare Value</label>
                <input
                    type="text"
                    value={config.value || ''}
                    onChange={(e) => updateConfig({ value: e.target.value })}
                    className="w-full rounded-md border border-white/10 bg-slate-800 p-2.5 text-sm text-white focus:border-blue-500 focus:outline-none placeholder:text-slate-600"
                    placeholder="active"
                />
            </div>
        </div>
    );
};
