import React from 'react';
import { useReactFlow } from 'reactflow';

interface DelayConfigProps {
    nodeId: string;
    data: any;
}

export const DelayConfig = ({ nodeId, data }: DelayConfigProps) => {
    const { setNodes } = useReactFlow();
    const delayMs = data.config?.delayMs || 1000;

    const handleChange = (val: number) => {
        setNodes((nds) => nds.map((n) => {
            if (n.id === nodeId) {
                return {
                    ...n,
                    data: {
                        ...n.data,
                        config: { ...n.data.config, delayMs: val }
                    }
                };
            }
            return n;
        }));
    };

    return (
        <div className="flex flex-col gap-3">
            <label className="text-xs font-semibold text-slate-400 uppercase tracking-wide">
                Delay Duration (ms)
            </label>
            <input
                type="number"
                value={delayMs}
                onChange={(e) => handleChange(Number(e.target.value))}
                className="w-full rounded-md border border-white/10 bg-slate-800 p-2.5 text-sm text-white focus:border-blue-500 focus:outline-none"
                placeholder="1000"
            />
            <div className="text-xs text-slate-500">
                Wait for {delayMs}ms ({ (delayMs / 1000).toFixed(1) } seconds) before proceeding.
            </div>
        </div>
    );
};
