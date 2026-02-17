'use client';

import { memo } from 'react';
import { Handle, Position, NodeProps } from 'reactflow';
import { Timer } from 'lucide-react';
import BaseNode from './BaseNode';
import { useAppSelector } from '@/lib/store/hooks';

const DelayNode = memo(({ id, data, selected }: NodeProps) => {
  const status = useAppSelector((state) => state.execution.nodeStatuses[id]);

  return (
    <BaseNode
      title={data.label || 'Delay'}
      icon={Timer}
      selected={selected}
      status={status}
      isConnectable={true}
    >
      <div className="text-xs text-slate-500">
        {data.config?.delayMs ? `Wait ${data.config.delayMs}ms` : 'Wait for a specified duration'}
      </div>
      
      <Handle
        type="target"
        position={Position.Top}
        isConnectable={true}
        className="!bg-slate-400 !w-3 !h-3 !-top-1.5 !border-2 !border-slate-900"
      />

      <Handle
        type="source"
        position={Position.Bottom}
        isConnectable={true}
        className="!bg-blue-500 !w-3 !h-3 !-bottom-1.5 !border-2 !border-slate-900"
      />
    </BaseNode>
  );
});

DelayNode.displayName = 'DelayNode';
export default DelayNode;
