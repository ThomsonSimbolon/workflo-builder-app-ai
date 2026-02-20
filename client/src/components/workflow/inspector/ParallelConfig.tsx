import React from 'react';
import { useReactFlow } from 'reactflow';
import { Plus, Trash2 } from 'lucide-react';

interface ParallelConfigProps {
    nodeId: string;
    data: any;
}

export const ParallelConfig = ({ nodeId, data }: ParallelConfigProps) => {
    const { setNodes } = useReactFlow();
    const config = data.config || {};
    const branches = config.branches || ['Branch A', 'Branch B'];

    const updateConfig = (newConfig: any) => {
        setNodes((nds) => nds.map((n) => {
            if (n.id === nodeId) {
                return { ...n, data: { ...n.data, config: { ...n.data.config, ...newConfig } } };
            }
            return n;
        }));
    };

    const addBranch = () => {
        updateConfig({ branches: [...branches, `Branch ${String.fromCharCode(65 + branches.length)}`] });
    };

    const removeBranch = (idx: number) => {
        const newBranches = branches.filter((_: any, i: number) => i !== idx);
        updateConfig({ branches: newBranches });
    };

    const updateBranch = (idx: number, value: string) => {
        const newBranches = [...branches];
        newBranches[idx] = value;
        updateConfig({ branches: newBranches });
    };

    return (
        <div className="flex flex-col gap-5">
            <div className="flex flex-col gap-3">
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wide flex justify-between items-center">
                    Parallel Branches
                    <button onClick={addBranch} className="p-1 hover:bg-blue-500/20 rounded text-blue-400 transition-colors">
                        <Plus className="h-4 w-4" />
                    </button>
                </label>
                {branches.map((branch: string, idx: number) => (
                    <div key={idx} className="flex gap-2 items-center">
                        <input
                            type="text"
                            value={branch}
                            onChange={(e) => updateBranch(idx, e.target.value)}
                            className="flex-1 rounded-md border border-white/10 bg-slate-800 p-2 text-xs text-white focus:border-blue-500 focus:outline-none"
                        />
                        {branches.length > 2 && (
                            <button onClick={() => removeBranch(idx)} className="p-2 hover:bg-red-500/20 rounded text-red-400 transition-colors">
                                <Trash2 className="h-3 w-3" />
                            </button>
                        )}
                    </div>
                ))}
            </div>
            <div className="text-xs text-slate-500">All branches execute concurrently.</div>
        </div>
    );
};
