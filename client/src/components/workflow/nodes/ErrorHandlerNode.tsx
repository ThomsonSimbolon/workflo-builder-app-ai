'use client';

import { memo } from 'react';
import { Handle, Position, NodeProps } from 'reactflow';
import { AlertTriangle } from 'lucide-react';
import BaseNode from './BaseNode';
import { useAppSelector } from '@/lib/store/hooks';

const ErrorHandlerNode = memo(({ id, data, selected }: NodeProps) => {
  const status = useAppSelector((state) => state.execution.nodeStatuses[id]);

  return (
    <BaseNode
      title={data.label || 'Error Handler'}
      icon={AlertTriangle}
      selected={selected}
      status={status}
      isConnectable={true}
    >
      <div className="text-xs text-slate-500">
        Catches errors
      </div>
      
      {/* Input only? Or Input+Output? Usually Input+Output to log error then continue */}
      <Handle
        type="target"
        position={Position.Top}
        isConnectable={true}
        className="!bg-red-400 !w-3 !h-3 !-top-1.5 !border-2 !border-slate-900"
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

ErrorHandlerNode.displayName = 'ErrorHandlerNode';
export default ErrorHandlerNode;
