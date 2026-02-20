import React from 'react';
import { useReactFlow } from 'reactflow';

interface SetVariableConfigProps {
    nodeId: string;
    data: any;
}

export const SetVariableConfig = ({ nodeId, data }: SetVariableConfigProps) => {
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
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wide">Variable Name</label>
                <input
                    type="text"
                    value={config.variableName || ''}
                    onChange={(e) => updateConfig({ variableName: e.target.value })}
                    className="w-full rounded-md border border-white/10 bg-slate-800 p-2.5 text-sm text-white focus:border-blue-500 focus:outline-none font-mono placeholder:text-slate-600"
                    placeholder="myVariable"
                />
            </div>
            <div className="flex flex-col gap-2">
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wide">Static Value</label>
                <input
                    type="text"
                    value={config.value || ''}
                    onChange={(e) => updateConfig({ value: e.target.value })}
                    className="w-full rounded-md border border-white/10 bg-slate-800 p-2.5 text-sm text-white focus:border-blue-500 focus:outline-none placeholder:text-slate-600"
                    placeholder="Hello World"
                />
            </div>
            <div className="flex flex-col gap-2">
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wide">Expression (optional)</label>
                <input
                    type="text"
                    value={config.expression || ''}
                    onChange={(e) => updateConfig({ expression: e.target.value })}
                    className="w-full rounded-md border border-white/10 bg-slate-800 p-2.5 text-sm text-white focus:border-blue-500 focus:outline-none font-mono placeholder:text-slate-600"
                    placeholder="data.user.name"
                />
                <div className="text-[10px] text-slate-500">If set, extracts value from input data using dot-notation. Overrides static value.</div>
            </div>
        </div>
    );
};
