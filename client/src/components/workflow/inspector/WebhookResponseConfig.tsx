import React from 'react';
import { useReactFlow } from 'reactflow';

interface WebhookResponseConfigProps {
    nodeId: string;
    data: any;
}

export const WebhookResponseConfig = ({ nodeId, data }: WebhookResponseConfigProps) => {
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
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wide">Status Code</label>
                <select
                    value={config.statusCode || 200}
                    onChange={(e) => updateConfig({ statusCode: Number(e.target.value) })}
                    className="w-full rounded-md border border-white/10 bg-slate-800 p-2.5 text-sm text-white focus:border-blue-500 focus:outline-none"
                >
                    <option value={200}>200 — OK</option>
                    <option value={201}>201 — Created</option>
                    <option value={202}>202 — Accepted</option>
                    <option value={204}>204 — No Content</option>
                    <option value={400}>400 — Bad Request</option>
                    <option value={404}>404 — Not Found</option>
                    <option value={500}>500 — Internal Server Error</option>
                </select>
            </div>
            <div className="flex flex-col gap-2">
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wide">Response Body (JSON)</label>
                <textarea
                    value={config.body || ''}
                    onChange={(e) => updateConfig({ body: e.target.value })}
                    className="w-full rounded-md border border-white/10 bg-slate-800 p-2.5 text-sm text-white focus:border-blue-500 focus:outline-none font-mono min-h-[80px] resize-y placeholder:text-slate-600"
                    placeholder={'{\n  "success": true,\n  "message": "Processed"\n}'}
                />
            </div>
        </div>
    );
};
