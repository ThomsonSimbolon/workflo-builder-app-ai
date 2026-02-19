import React from 'react';
import { useReactFlow } from 'reactflow';

interface ConditionConfigProps {
    nodeId: string;
    data: any;
}

const operators = [
    { value: 'equals', label: 'Equals (==)' },
    { value: 'not_equals', label: 'Not Equals (!=)' },
    { value: 'gt', label: 'Greater Than (>)' },
    { value: 'gte', label: 'Greater or Equal (>=)' },
    { value: 'lt', label: 'Less Than (<)' },
    { value: 'lte', label: 'Less or Equal (<=)' },
    { value: 'contains', label: 'Contains' },
    { value: 'not_contains', label: 'Not Contains' },
    { value: 'starts_with', label: 'Starts With' },
    { value: 'ends_with', label: 'Ends With' },
    { value: 'is_empty', label: 'Is Empty' },
    { value: 'is_not_empty', label: 'Is Not Empty' },
];

export const ConditionConfig = ({ nodeId, data }: ConditionConfigProps) => {
    const { setNodes } = useReactFlow();
    const config = data.config || {};
    const field = config.field || '';
    const operator = config.operator || 'equals';
    const value = config.value || '';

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

    const noValueOperators = ['is_empty', 'is_not_empty'];

    return (
        <div className="flex flex-col gap-5">
            {/* Field */}
            <div className="flex flex-col gap-2">
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wide">Field to Evaluate</label>
                <input
                    type="text"
                    value={field}
                    onChange={(e) => updateConfig({ field: e.target.value })}
                    className="w-full rounded-md border border-white/10 bg-slate-800 p-2.5 text-sm text-white focus:border-blue-500 focus:outline-none font-mono placeholder:text-slate-600"
                    placeholder="e.g. data.status"
                />
                <div className="text-xs text-slate-500">
                    Path to the field in the input JSON that will be evaluated.
                </div>
            </div>

            {/* Operator */}
            <div className="flex flex-col gap-2">
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wide">Operator</label>
                <select
                    value={operator}
                    onChange={(e) => updateConfig({ operator: e.target.value })}
                    className="w-full rounded-md border border-white/10 bg-slate-800 p-2.5 text-sm text-white focus:border-blue-500 focus:outline-none"
                >
                    {operators.map((op) => (
                        <option key={op.value} value={op.value}>{op.label}</option>
                    ))}
                </select>
            </div>

            {/* Value (hidden for is_empty/is_not_empty) */}
            {!noValueOperators.includes(operator) && (
                <div className="flex flex-col gap-2">
                    <label className="text-xs font-semibold text-slate-400 uppercase tracking-wide">Compare Value</label>
                    <input
                        type="text"
                        value={value}
                        onChange={(e) => updateConfig({ value: e.target.value })}
                        className="w-full rounded-md border border-white/10 bg-slate-800 p-2.5 text-sm text-white focus:border-blue-500 focus:outline-none placeholder:text-slate-600"
                        placeholder="e.g. active"
                    />
                </div>
            )}

            {/* Preview */}
            <div className="bg-slate-800/50 border border-white/5 rounded-md p-3">
                <div className="text-xs text-slate-500 mb-1">Condition Preview</div>
                <div className="text-sm font-mono text-emerald-400">
                    {field || '<field>'} <span className="text-blue-400">{operator}</span>{' '}
                    {!noValueOperators.includes(operator) && (
                        <span className="text-amber-400">{value ? JSON.stringify(value) : '<value>'}</span>
                    )}
                </div>
            </div>
        </div>
    );
};
