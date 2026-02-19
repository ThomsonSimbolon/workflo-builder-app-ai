import React from 'react';
import { useReactFlow } from 'reactflow';
import { Plus, Trash2 } from 'lucide-react';

interface ActionConfigProps {
    nodeId: string;
    data: any;
}

export const ActionConfig = ({ nodeId, data }: ActionConfigProps) => {
    const { setNodes } = useReactFlow();
    const config = data.config || {};
    const url = config.url || '';
    const method = config.method || 'GET';
    const bodyTemplate = config.bodyTemplate || '';
    const headers = config.headers || [];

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

    const addHeader = () => {
        updateConfig({ headers: [...headers, { key: '', value: '' }] });
    };

    const removeHeader = (index: number) => {
        const newHeaders = [...headers];
        newHeaders.splice(index, 1);
        updateConfig({ headers: newHeaders });
    };

    const updateHeader = (index: number, field: string, value: string) => {
        const newHeaders = [...headers];
        newHeaders[index] = { ...newHeaders[index], [field]: value };
        updateConfig({ headers: newHeaders });
    };

    return (
        <div className="flex flex-col gap-5">
            {/* URL */}
            <div className="flex flex-col gap-2">
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wide">Request URL</label>
                <input
                    type="text"
                    value={url}
                    onChange={(e) => updateConfig({ url: e.target.value })}
                    className="w-full rounded-md border border-white/10 bg-slate-800 p-2.5 text-sm text-white focus:border-blue-500 focus:outline-none font-mono placeholder:text-slate-600"
                    placeholder="https://api.example.com/endpoint"
                />
            </div>

            {/* Method */}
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
                    <option value="PATCH">PATCH</option>
                    <option value="DELETE">DELETE</option>
                </select>
            </div>

            {/* Headers */}
            <div className="flex flex-col gap-3">
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wide flex justify-between items-center">
                    Headers
                    <button onClick={addHeader} className="p-1 hover:bg-blue-500/20 rounded text-blue-400 transition-colors">
                        <Plus className="h-4 w-4" />
                    </button>
                </label>

                {headers.length === 0 && (
                    <div className="text-xs text-slate-500 italic p-2 border border-dashed border-white/10 rounded">
                        No custom headers defined.
                    </div>
                )}

                {headers.map((h: any, idx: number) => (
                    <div key={idx} className="flex gap-2 items-center">
                        <input
                            type="text"
                            value={h.key}
                            onChange={(e) => updateHeader(idx, 'key', e.target.value)}
                            className="flex-1 rounded-md border border-white/10 bg-slate-800 p-2 text-xs text-white focus:border-blue-500 focus:outline-none"
                            placeholder="Header name"
                        />
                        <input
                            type="text"
                            value={h.value}
                            onChange={(e) => updateHeader(idx, 'value', e.target.value)}
                            className="flex-1 rounded-md border border-white/10 bg-slate-800 p-2 text-xs text-white focus:border-blue-500 focus:outline-none"
                            placeholder="Value"
                        />
                        <button onClick={() => removeHeader(idx)} className="p-2 hover:bg-red-500/20 rounded text-red-400 transition-colors">
                            <Trash2 className="h-4 w-4" />
                        </button>
                    </div>
                ))}
            </div>

            {/* Body Template (for POST/PUT/PATCH) */}
            {['POST', 'PUT', 'PATCH'].includes(method) && (
                <div className="flex flex-col gap-2">
                    <label className="text-xs font-semibold text-slate-400 uppercase tracking-wide">Request Body (JSON)</label>
                    <textarea
                        value={bodyTemplate}
                        onChange={(e) => updateConfig({ bodyTemplate: e.target.value })}
                        className="w-full rounded-md border border-white/10 bg-slate-800 p-2.5 text-sm text-white focus:border-blue-500 focus:outline-none font-mono min-h-[100px] resize-y placeholder:text-slate-600"
                        placeholder={'{\n  "key": "{{input.value}}"\n}'}
                    />
                    <div className="text-xs text-slate-500">
                        Use <code className="text-blue-400">{'{{input.field}}'}</code> to reference input data.
                    </div>
                </div>
            )}
        </div>
    );
};
