import React from 'react';
import { useReactFlow } from 'reactflow';

interface WaitEventConfigProps {
    nodeId: string;
    data: any;
}

export const WaitEventConfig = ({ nodeId, data }: WaitEventConfigProps) => {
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
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wide">Event Name</label>
                <input
                    type="text"
                    value={config.eventName || ''}
                    onChange={(e) => updateConfig({ eventName: e.target.value })}
                    className="w-full rounded-md border border-white/10 bg-slate-800 p-2.5 text-sm text-white focus:border-blue-500 focus:outline-none font-mono placeholder:text-slate-600"
                    placeholder="payment.completed"
                />
            </div>
            <div className="flex flex-col gap-2">
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wide">Timeout (seconds)</label>
                <input
                    type="number"
                    value={config.timeoutMs ? config.timeoutMs / 1000 : 3600}
                    onChange={(e) => updateConfig({ timeoutMs: Number(e.target.value) * 1000 })}
                    className="w-full rounded-md border border-white/10 bg-slate-800 p-2.5 text-sm text-white focus:border-blue-500 focus:outline-none"
                    min={1}
                />
                <div className="text-[10px] text-slate-500">Workflow will fail if the event is not received within this time.</div>
            </div>
        </div>
    );
};
