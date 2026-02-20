import React from 'react';
import { useReactFlow } from 'reactflow';

interface CodeConfigProps {
    nodeId: string;
    data: any;
}

export const CodeConfig = ({ nodeId, data }: CodeConfigProps) => {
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
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wide">Language</label>
                <select
                    value={config.language || 'javascript'}
                    onChange={(e) => updateConfig({ language: e.target.value })}
                    className="w-full rounded-md border border-white/10 bg-slate-800 p-2.5 text-sm text-white focus:border-blue-500 focus:outline-none"
                >
                    <option value="javascript">JavaScript</option>
                    <option value="typescript">TypeScript</option>
                </select>
            </div>
            <div className="flex flex-col gap-2">
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wide">Code</label>
                <textarea
                    value={config.code || ''}
                    onChange={(e) => updateConfig({ code: e.target.value })}
                    className="w-full rounded-md border border-white/10 bg-slate-800 p-2.5 text-sm text-white focus:border-blue-500 focus:outline-none font-mono min-h-[160px] resize-y placeholder:text-slate-600 leading-relaxed"
                    placeholder={'// input is available as a variable\nconst result = input.data;\nreturn { processed: result };'}
                    spellCheck={false}
                />
                <div className="text-[10px] text-slate-500">
                    The <code className="text-blue-400">input</code> variable contains data from the previous node. Use <code className="text-blue-400">return</code> to pass data downstream.
                </div>
            </div>
        </div>
    );
};
