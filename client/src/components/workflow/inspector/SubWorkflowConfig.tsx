import React from 'react';
import { useReactFlow } from 'reactflow';

interface SubWorkflowConfigProps {
    nodeId: string;
    data: any;
}

export const SubWorkflowConfig = ({ nodeId, data }: SubWorkflowConfigProps) => {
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
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wide">Workflow ID</label>
                <input
                    type="text"
                    value={config.workflowId || ''}
                    onChange={(e) => updateConfig({ workflowId: e.target.value })}
                    className="w-full rounded-md border border-white/10 bg-slate-800 p-2.5 text-sm text-white focus:border-blue-500 focus:outline-none font-mono placeholder:text-slate-600"
                    placeholder="workflow_abc123"
                />
            </div>
            <div className="flex flex-col gap-2">
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wide">Workflow Name</label>
                <input
                    type="text"
                    value={config.workflowName || ''}
                    onChange={(e) => updateConfig({ workflowName: e.target.value })}
                    className="w-full rounded-md border border-white/10 bg-slate-800 p-2.5 text-sm text-white focus:border-blue-500 focus:outline-none placeholder:text-slate-600"
                    placeholder="My Sub-Workflow"
                />
            </div>
            <div className="text-xs text-slate-500 p-2 border border-dashed border-white/10 rounded">
                💡 The sub-workflow will receive the current execution data as input and its output will be passed downstream.
            </div>
        </div>
    );
};
