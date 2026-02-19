import React, { useState } from 'react';
import { useReactFlow } from 'reactflow';

interface TriggerConfigProps {
    nodeId: string;
    data: any;
}

export const TriggerConfig = ({ nodeId, data }: TriggerConfigProps) => {
    const { setNodes } = useReactFlow();
    const config = data.config || {};
    const triggerType = config.triggerType || 'webhook';
    const method = config.method || 'POST';
    const path = config.path || '';
    const cronExpression = config.cronExpression || '';

    const updateConfig = (newConfig: any) => {
        setNodes((nds) => nds.map((n) => {
            if (n.id === nodeId) {
                return {
                    ...n,
                    data: {
                        ...n.data,
                        config: { ...n.data.config, ...newConfig }
                    }
                };
            }
            return n;
        }));
    };

    return (
        <div className="flex flex-col gap-5">
            {/* Trigger Type */}
            <div className="flex flex-col gap-2">
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wide">Trigger Type</label>
                <select
                    value={triggerType}
                    onChange={(e) => updateConfig({ triggerType: e.target.value })}
                    className="w-full rounded-md border border-white/10 bg-slate-800 p-2.5 text-sm text-white focus:border-blue-500 focus:outline-none"
                >
                    <option value="webhook">Webhook (HTTP)</option>
                    <option value="schedule">Schedule (CRON)</option>
                    <option value="manual">Manual Trigger</option>
                </select>
            </div>

            {/* Webhook Settings */}
            {triggerType === 'webhook' && (
                <>
                    <div className="flex flex-col gap-2">
                        <label className="text-xs font-semibold text-slate-400 uppercase tracking-wide">HTTP Method</label>
                        <select
                            value={method}
                            onChange={(e) => updateConfig({ method: e.target.value })}
                            className="w-full rounded-md border border-white/10 bg-slate-800 p-2.5 text-sm text-white focus:border-blue-500 focus:outline-none"
                        >
                            <option value="GET">GET</option>
                            <option value="POST">POST</option>
                            <option value="PUT">PUT</option>
                            <option value="DELETE">DELETE</option>
                        </select>
                    </div>
                    <div className="flex flex-col gap-2">
                        <label className="text-xs font-semibold text-slate-400 uppercase tracking-wide">Webhook Path</label>
                        <input
                            type="text"
                            value={path}
                            onChange={(e) => updateConfig({ path: e.target.value })}
                            className="w-full rounded-md border border-white/10 bg-slate-800 p-2.5 text-sm text-white focus:border-blue-500 focus:outline-none font-mono placeholder:text-slate-600"
                            placeholder="/api/webhook/my-flow"
                        />
                    </div>
                </>
            )}

            {/* Schedule Settings */}
            {triggerType === 'schedule' && (
                <div className="flex flex-col gap-2">
                    <label className="text-xs font-semibold text-slate-400 uppercase tracking-wide">CRON Expression</label>
                    <input
                        type="text"
                        value={cronExpression}
                        onChange={(e) => updateConfig({ cronExpression: e.target.value })}
                        className="w-full rounded-md border border-white/10 bg-slate-800 p-2.5 text-sm text-white focus:border-blue-500 focus:outline-none font-mono placeholder:text-slate-600"
                        placeholder="0 */5 * * * *"
                    />
                    <div className="text-xs text-slate-500">
                        Standard CRON syntax. Example: <code className="text-blue-400">0 */5 * * * *</code> = every 5 minutes.
                    </div>
                </div>
            )}

            {/* Manual Info */}
            {triggerType === 'manual' && (
                <div className="text-xs text-slate-500 bg-slate-800/50 border border-white/5 rounded-md p-3">
                    This workflow can be triggered manually from the dashboard or by clicking the <strong className="text-slate-300">Run</strong> button in the editor.
                </div>
            )}
        </div>
    );
};
