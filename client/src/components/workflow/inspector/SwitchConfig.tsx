import React from 'react';
import { useReactFlow } from 'reactflow';
import { Plus, Trash2 } from 'lucide-react';

interface SwitchConfigProps {
    nodeId: string;
    data: any;
}

export const SwitchConfig = ({ nodeId, data }: SwitchConfigProps) => {
    const { setNodes } = useReactFlow();
    const config = data.config || {};
    const expression = config.expression || '';
    const cases = config.cases || [];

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

    const addCase = () => {
        const newCase = { value: '', branchId: `case-${Date.now()}` };
        updateConfig({ cases: [...cases, newCase] });
    };

    const removeCase = (index: number) => {
        const newCases = [...cases];
        newCases.splice(index, 1);
        updateConfig({ cases: newCases });
    };

    const updateCase = (index: number, field: string, value: string) => {
        const newCases = [...cases];
        newCases[index] = { ...newCases[index], [field]: value };
        updateConfig({ cases: newCases });
    };

    return (
        <div className="flex flex-col gap-5">
            {/* Expression */}
            <div className="flex flex-col gap-2">
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wide">
                    Expression to Evaluate
                </label>
                <input
                    type="text"
                    value={expression}
                    onChange={(e) => updateConfig({ expression: e.target.value })}
                    className="w-full rounded-md border border-white/10 bg-slate-800 p-2.5 text-sm text-white focus:border-blue-500 focus:outline-none"
                    placeholder="e.g. status"
                />
            </div>

            {/* Cases */}
            <div className="flex flex-col gap-3">
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wide flex justify-between items-center">
                    Cases
                    <button onClick={addCase} className="p-1 hover:bg-blue-500/20 rounded text-blue-400 transition-colors">
                        <Plus className="h-4 w-4" />
                    </button>
                </label>
                
                {cases.length === 0 && (
                    <div className="text-xs text-slate-500 italic p-2 border border-dashed border-white/10 rounded">
                        No cases defined. Only default branch will run.
                    </div>
                )}

                {cases.map((c: any, idx: number) => (
                    <div key={idx} className="flex gap-2 items-center">
                        <input
                            type="text"
                            value={c.value}
                            onChange={(e) => updateCase(idx, 'value', e.target.value)}
                            className="flex-1 rounded-md border border-white/10 bg-slate-800 p-2 text-sm text-white focus:border-blue-500 focus:outline-none"
                            placeholder="Value match"
                        />
                        <button onClick={() => removeCase(idx)} className="p-2 hover:bg-red-500/20 rounded text-red-400 transition-colors">
                            <Trash2 className="h-4 w-4" />
                        </button>
                    </div>
                ))}
            </div>
            
            <div className="text-xs text-slate-500">
                Define the field to check and the values to match. Each case creates a separate output handle.
            </div>
        </div>
    );
};
