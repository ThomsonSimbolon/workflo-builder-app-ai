import React from 'react';
import { useReactFlow } from 'reactflow';

interface HumanApprovalConfigProps {
    nodeId: string;
    data: any;
}

export const HumanApprovalConfig = ({ nodeId, data }: HumanApprovalConfigProps) => {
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
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wide">Approver</label>
                <input
                    type="text"
                    value={config.approver || ''}
                    onChange={(e) => updateConfig({ approver: e.target.value })}
                    className="w-full rounded-md border border-white/10 bg-slate-800 p-2.5 text-sm text-white focus:border-blue-500 focus:outline-none placeholder:text-slate-600"
                    placeholder="admin@company.com or ADMIN role"
                />
            </div>
            <div className="flex flex-col gap-2">
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wide">Approval Message</label>
                <textarea
                    value={config.message || ''}
                    onChange={(e) => updateConfig({ message: e.target.value })}
                    className="w-full rounded-md border border-white/10 bg-slate-800 p-2.5 text-sm text-white focus:border-blue-500 focus:outline-none min-h-[80px] resize-y placeholder:text-slate-600"
                    placeholder="Please review and approve this workflow step."
                />
            </div>
            <div className="flex flex-col gap-2">
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wide">Timeout (hours)</label>
                <input
                    type="number"
                    value={config.timeoutMs ? config.timeoutMs / 3600000 : 24}
                    onChange={(e) => updateConfig({ timeoutMs: Number(e.target.value) * 3600000 })}
                    className="w-full rounded-md border border-white/10 bg-slate-800 p-2.5 text-sm text-white focus:border-blue-500 focus:outline-none"
                    min={1}
                    max={168}
                />
            </div>
        </div>
    );
};
