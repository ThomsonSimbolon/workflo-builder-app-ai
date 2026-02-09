'use client';

import { memo } from 'react';
import { Handle, Position, NodeProps } from 'reactflow';
import { Activity } from 'lucide-react';
import BaseNode from './BaseNode';
import { useAppSelector } from '@/lib/store/hooks';

const ActionNode = memo(({ id, data, selected }: NodeProps) => {
  const status = useAppSelector((state) => state.execution.nodeStatuses[id]);

  return (
    <BaseNode
      title={data.label || 'Action'}
      icon={Activity}
      selected={selected}
      status={status}
      isConnectable={true}
    >
      <div className="text-xs text-slate-500">
        Takes input and produces output
      </div>
      
      {/* Input Handle */}
      <Handle
        type="target"
        position={Position.Top}
        isConnectable={true}
        className="!bg-slate-400 !w-3 !h-3 !-top-1.5"
      />

       {/* Output Handle */}
      <Handle
        type="source"
        position={Position.Bottom}
        isConnectable={true}
        className="!bg-blue-500 !w-3 !h-3 !-bottom-1.5"
      />
    </BaseNode>
  );
});

ActionNode.displayName = 'ActionNode';
export default ActionNode;
