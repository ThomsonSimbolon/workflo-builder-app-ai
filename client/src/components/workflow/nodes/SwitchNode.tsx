'use client';

import { memo } from 'react';
import { Handle, Position, NodeProps } from 'reactflow';
import { Shuffle } from 'lucide-react';
import BaseNode from './BaseNode';
import { useAppSelector } from '@/lib/store/hooks';

const SwitchNode = memo(({ id, data, selected }: NodeProps) => {
  const status = useAppSelector((state) => state.execution.nodeStatuses[id]);

  const cases = data.config?.cases || [];
  const defaultBranchId = data.config?.defaultBranchId || 'default';

  return (
    <BaseNode
      title={data.label || 'Switch'}
      icon={Shuffle}
      selected={selected}
      status={status}
      isConnectable={true}
    >
      <div className="text-xs text-slate-500 mb-2">
        {data.config?.expression ? `Match: ${data.config.expression}` : 'Configure cases in Inspector'}
      </div>

      {/* Dynamic Output Handles for Cases */}
      <div className="flex flex-col gap-2 mt-2">
        {cases.map((c: any, index: number) => (
           <div key={c.branchId || index} className="relative flex items-center justify-end h-6">
                <span className="text-[10px] text-slate-400 mr-4 truncate max-w-[120px]" title={c.value}>
                    Case: {c.value}
                </span>
                <Handle
                    type="source"
                    position={Position.Right}
                    id={c.branchId}
                    isConnectable={true}
                    className="!bg-indigo-500 !w-3 !h-3 !-right-1.5 !border-2 !border-slate-900"
                    style={{ top: '50%' }}
                />
           </div>
        ))}

        {/* Default Branch */}
        <div className="relative flex items-center justify-end h-6 border-t border-white/5 pt-1">
             <span className="text-[10px] text-slate-500 mr-4">Default</span>
             <Handle
                type="source"
                position={Position.Right}
                id={defaultBranchId}
                isConnectable={true}
                className="!bg-slate-500 !w-3 !h-3 !-right-1.5 !border-2 !border-slate-900"
                style={{ top: '50%' }}
            />
        </div>
      </div>
      
      {/* Input Handle */}
      <Handle
        type="target"
        position={Position.Top}
        isConnectable={true}
        className="!bg-slate-400 !w-3 !h-3 !-top-1.5 !border-2 !border-slate-900"
      />
    </BaseNode>
  );
});

SwitchNode.displayName = 'SwitchNode';
export default SwitchNode;
