import React from 'react';
import { useReactFlow } from 'reactflow';

interface ScheduleTimerConfigProps {
    nodeId: string;
    data: any;
}

export const ScheduleTimerConfig = ({ nodeId, data }: ScheduleTimerConfigProps) => {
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
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wide">CRON Expression</label>
                <input
                    type="text"
                    value={config.cron || ''}
                    onChange={(e) => updateConfig({ cron: e.target.value })}
                    className="w-full rounded-md border border-white/10 bg-slate-800 p-2.5 text-sm text-white focus:border-blue-500 focus:outline-none font-mono placeholder:text-slate-600"
                    placeholder="0 0 * * *"
                />
                <div className="text-[10px] text-slate-500">
                    Standard CRON format: minute hour day month weekday
                </div>
            </div>
            <div className="flex flex-col gap-2">
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wide">Fixed Delay (ms) — Alternative</label>
                <input
                    type="number"
                    value={config.fixedDelayMs || ''}
                    onChange={(e) => updateConfig({ fixedDelayMs: e.target.value ? Number(e.target.value) : undefined })}
                    className="w-full rounded-md border border-white/10 bg-slate-800 p-2.5 text-sm text-white focus:border-blue-500 focus:outline-none"
                    placeholder="60000"
                    min={0}
                />
                <div className="text-[10px] text-slate-500">If set, overrides CRON with a fixed delay.</div>
            </div>
        </div>
    );
};
