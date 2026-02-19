import React from 'react';
import { useReactFlow } from 'reactflow';

interface ErrorHandlerConfigProps {
    nodeId: string;
    data: any;
}

export const ErrorHandlerConfig = ({ nodeId, data }: ErrorHandlerConfigProps) => {
    const { setNodes } = useReactFlow();
    const config = data.config || {};
    const action = config.action || 'log';
    const retryAttempts = config.retryAttempts ?? 0;
    const notifyChannel = config.notifyChannel || '';
    const fallbackValue = config.fallbackValue || '';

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
            {/* Error Action */}
            <div className="flex flex-col gap-2">
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wide">On Error Action</label>
                <select
                    value={action}
                    onChange={(e) => updateConfig({ action: e.target.value })}
                    className="w-full rounded-md border border-white/10 bg-slate-800 p-2.5 text-sm text-white focus:border-blue-500 focus:outline-none"
                >
                    <option value="log">Log Error &amp; Continue</option>
                    <option value="retry">Retry Failed Node</option>
                    <option value="notify">Notify (Webhook/Email)</option>
                    <option value="fallback">Use Fallback Value</option>
                </select>
            </div>

            {/* Retry Config */}
            {action === 'retry' && (
                <div className="flex flex-col gap-2">
                    <label className="text-xs font-semibold text-slate-400 uppercase tracking-wide">Retry Attempts</label>
                    <input
                        type="number"
                        value={retryAttempts}
                        onChange={(e) => updateConfig({ retryAttempts: Number(e.target.value) })}
                        min={1}
                        max={10}
                        className="w-full rounded-md border border-white/10 bg-slate-800 p-2.5 text-sm text-white focus:border-blue-500 focus:outline-none"
                    />
                    <div className="text-xs text-slate-500">
                        Number of times to retry the failed node before giving up.
                    </div>
                </div>
            )}

            {/* Notify Config */}
            {action === 'notify' && (
                <div className="flex flex-col gap-2">
                    <label className="text-xs font-semibold text-slate-400 uppercase tracking-wide">Notification URL</label>
                    <input
                        type="text"
                        value={notifyChannel}
                        onChange={(e) => updateConfig({ notifyChannel: e.target.value })}
                        className="w-full rounded-md border border-white/10 bg-slate-800 p-2.5 text-sm text-white focus:border-blue-500 focus:outline-none font-mono placeholder:text-slate-600"
                        placeholder="https://hooks.slack.com/services/..."
                    />
                    <div className="text-xs text-slate-500">
                        Webhook endpoint to send error notifications to.
                    </div>
                </div>
            )}

            {/* Fallback Config */}
            {action === 'fallback' && (
                <div className="flex flex-col gap-2">
                    <label className="text-xs font-semibold text-slate-400 uppercase tracking-wide">Fallback Value (JSON)</label>
                    <textarea
                        value={fallbackValue}
                        onChange={(e) => updateConfig({ fallbackValue: e.target.value })}
                        className="w-full rounded-md border border-white/10 bg-slate-800 p-2.5 text-sm text-white focus:border-blue-500 focus:outline-none font-mono min-h-[80px] resize-y placeholder:text-slate-600"
                        placeholder={'{\n  "status": "fallback",\n  "data": null\n}'}
                    />
                    <div className="text-xs text-slate-500">
                        This value will be passed to the next node instead of the error.
                    </div>
                </div>
            )}

            {/* Info */}
            <div className="text-xs text-slate-500 bg-slate-800/50 border border-white/5 rounded-md p-3 leading-relaxed">
                Connect this node to any node&apos;s <strong className="text-red-400">error output</strong> to catch failures. The error details will be available in the input data.
            </div>
        </div>
    );
};
