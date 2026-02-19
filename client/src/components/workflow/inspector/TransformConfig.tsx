import React from 'react';
import { useReactFlow } from 'reactflow';
import { Plus, Trash2 } from 'lucide-react';

interface TransformConfigProps {
    nodeId: string;
    data: any;
}

export const TransformConfig = ({ nodeId, data }: TransformConfigProps) => {
    const { setNodes } = useReactFlow();
    const config = data.config || {};
    const mode = config.mode || 'mapping';
    const mappings = config.mapping || [];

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

    const addMapping = () => {
        updateConfig({ mapping: [...mappings, { source: '', target: '' }] });
    };

    const removeMapping = (index: number) => {
        const newMaps = [...mappings];
        newMaps.splice(index, 1);
        updateConfig({ mapping: newMaps });
    };

    const updateMapping = (index: number, field: string, value: string) => {
        const newMaps = [...mappings];
        newMaps[index] = { ...newMaps[index], [field]: value };
        updateConfig({ mapping: newMaps });
    };

    return (
        <div className="flex flex-col gap-5">
            {/* Mode Selection */}
            <div className="flex flex-col gap-2">
                 <label className="text-xs font-semibold text-slate-400 uppercase tracking-wide">Mode</label>
                 <select 
                    value={mode}
                    onChange={(e) => updateConfig({ mode: e.target.value })}
                    className="w-full rounded-md border border-white/10 bg-slate-800 p-2.5 text-sm text-white focus:border-blue-500 focus:outline-none"
                 >
                     <option value="mapping">Key-Value Mapping</option>
                     <option value="template" disabled>Template (Coming Soon)</option>
                 </select>
            </div>

            {/* Mappings */}
            {mode === 'mapping' && (
                <div className="flex flex-col gap-3">
                    <label className="text-xs font-semibold text-slate-400 uppercase tracking-wide flex justify-between items-center">
                        Fields
                        <button onClick={addMapping} className="p-1 hover:bg-blue-500/20 rounded text-blue-400 transition-colors">
                            <Plus className="h-4 w-4" />
                        </button>
                    </label>
                    
                    {mappings.length === 0 && (
                        <div className="text-xs text-slate-500 italic p-2 border border-dashed border-white/10 rounded">
                            No Mappings defined. Result will be empty.
                        </div>
                    )}

                    {mappings.map((map: any, idx: number) => (
                        <div key={idx} className="flex gap-2 items-center">
                            <input
                                type="text"
                                value={map.source}
                                onChange={(e) => updateMapping(idx, 'source', e.target.value)}
                                className="flex-1 rounded-md border border-white/10 bg-slate-800 p-2 text-xs text-white focus:border-blue-500 focus:outline-none"
                                placeholder="Source (e.g. user.id)"
                            />
                            <span className="text-slate-500">→</span>
                            <input
                                type="text"
                                value={map.target}
                                onChange={(e) => updateMapping(idx, 'target', e.target.value)}
                                className="flex-1 rounded-md border border-white/10 bg-slate-800 p-2 text-xs text-white focus:border-blue-500 focus:outline-none"
                                placeholder="Target (e.g. userId)"
                            />
                            <button onClick={() => removeMapping(idx)} className="p-2 hover:bg-red-500/20 rounded text-red-400 transition-colors">
                                <Trash2 className="h-4 w-4" />
                            </button>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};
