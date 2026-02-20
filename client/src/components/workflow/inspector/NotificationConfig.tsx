import React from 'react';
import { useReactFlow } from 'reactflow';

interface NotificationConfigProps {
    nodeId: string;
    data: any;
}

export const NotificationConfig = ({ nodeId, data }: NotificationConfigProps) => {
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
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wide">Channel</label>
                <select
                    value={config.channel || 'email'}
                    onChange={(e) => updateConfig({ channel: e.target.value })}
                    className="w-full rounded-md border border-white/10 bg-slate-800 p-2.5 text-sm text-white focus:border-blue-500 focus:outline-none"
                >
                    <option value="email">📧 Email</option>
                    <option value="slack">💬 Slack</option>
                    <option value="discord">🎮 Discord</option>
                    <option value="webhook">🔗 Webhook</option>
                </select>
            </div>
            <div className="flex flex-col gap-2">
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wide">Recipient</label>
                <input
                    type="text"
                    value={config.recipient || ''}
                    onChange={(e) => updateConfig({ recipient: e.target.value })}
                    className="w-full rounded-md border border-white/10 bg-slate-800 p-2.5 text-sm text-white focus:border-blue-500 focus:outline-none placeholder:text-slate-600"
                    placeholder={config.channel === 'slack' ? '#channel' : config.channel === 'webhook' ? 'https://...' : 'user@example.com'}
                />
            </div>
            {config.channel === 'email' && (
                <div className="flex flex-col gap-2">
                    <label className="text-xs font-semibold text-slate-400 uppercase tracking-wide">Subject</label>
                    <input
                        type="text"
                        value={config.subject || ''}
                        onChange={(e) => updateConfig({ subject: e.target.value })}
                        className="w-full rounded-md border border-white/10 bg-slate-800 p-2.5 text-sm text-white focus:border-blue-500 focus:outline-none placeholder:text-slate-600"
                        placeholder="Workflow Notification"
                    />
                </div>
            )}
            <div className="flex flex-col gap-2">
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wide">Message</label>
                <textarea
                    value={config.message || ''}
                    onChange={(e) => updateConfig({ message: e.target.value })}
                    className="w-full rounded-md border border-white/10 bg-slate-800 p-2.5 text-sm text-white focus:border-blue-500 focus:outline-none min-h-[80px] resize-y placeholder:text-slate-600"
                    placeholder="Workflow step completed successfully."
                />
            </div>
        </div>
    );
};
