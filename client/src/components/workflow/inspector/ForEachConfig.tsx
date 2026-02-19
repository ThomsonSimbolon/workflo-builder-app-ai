import React from 'react';
import { useReactFlow } from 'reactflow';

interface ForEachConfigProps {
    nodeId: string;
    data: any;
}

export const ForEachConfig = ({ nodeId, data }: ForEachConfigProps) => {
    const { setNodes } = useReactFlow();
    const itemsPath = data.config?.itemsPath || '';

    const handleChange = (val: string) => {
        setNodes((nds) => nds.map((n) => {
            if (n.id === nodeId) {
                return {
                    ...n,
                    data: {
                        ...n.data,
                        config: { ...n.data.config, itemsPath: val }
                    }
                };
            }
            return n;
        }));
    };

    return (
        <div className="flex flex-col gap-3">
            <label className="text-xs font-semibold text-slate-400 uppercase tracking-wide">
                Array Path
            </label>
            <input
                type="text"
                value={itemsPath}
                onChange={(e) => handleChange(e.target.value)}
                className="w-full rounded-md border border-white/10 bg-slate-800 p-2.5 text-sm text-white focus:border-blue-500 focus:outline-none placeholder:text-slate-600"
                placeholder="e.g. data.users"
            />
            <div className="text-xs text-slate-500">
                Path to the array in the input JSON (e.g. <code>users</code> or <code>response.body.items</code>).
            </div>
        </div>
    );
};
