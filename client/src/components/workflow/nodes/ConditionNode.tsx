'use client';

import { memo } from 'react';
import { Handle, Position, NodeProps } from 'reactflow';
import { GitBranch } from 'lucide-react';
import BaseNode from './BaseNode';
import { useAppSelector } from '@/lib/store/hooks';

const ConditionNode = memo(({ id, data, selected }: NodeProps) => {
  const status = useAppSelector((state) => state.execution.nodeStatuses[id]);

  return (
    <BaseNode
      id={id}
      title={data.label || 'Condition'}
      icon={GitBranch}
      category="condition"
      selected={selected}
      status={status}
      isConnectable={true}
    >
      {/* Condition Summary */}
      <div className="text-xs text-slate-500 mb-3">
        {data.config?.field ? (
          <span className="font-mono">
            {data.config.field}{' '}
            <span className="text-blue-400">{data.config.operator || '=='}</span>{' '}
            {JSON.stringify(data.config.value)}
          </span>
        ) : (
          'Configure condition in Inspector'
        )}
      </div>

      {/* Branch Labels */}
      <div className="flex items-center justify-between px-1">
        <div className="flex items-center gap-1">
          <div className="h-2 w-2 rounded-full bg-emerald-500" />
          <span className="text-[10px] font-medium text-emerald-400">True</span>
        </div>
        <div className="flex items-center gap-1">
          <span className="text-[10px] font-medium text-red-400">False</span>
          <div className="h-2 w-2 rounded-full bg-red-500" />
        </div>
      </div>

      {/* Input Handle (Top) */}
      <Handle
        type="target"
        position={Position.Top}
        isConnectable={true}
        className="!bg-slate-400 !w-3 !h-3 !-top-1.5 !border-2 !border-slate-900"
      />

      {/* True Output Handle (Bottom-Left) */}
      <Handle
        type="source"
        position={Position.Bottom}
        id="true"
        isConnectable={true}
        className="!bg-emerald-500 !w-3 !h-3 !-bottom-1.5 !border-2 !border-slate-900"
        style={{ left: '30%' }}
      />

      {/* False Output Handle (Bottom-Right) */}
      <Handle
        type="source"
        position={Position.Bottom}
        id="false"
        isConnectable={true}
        className="!bg-red-500 !w-3 !h-3 !-bottom-1.5 !border-2 !border-slate-900"
        style={{ left: '70%' }}
      />
    </BaseNode>
  );
});

ConditionNode.displayName = 'ConditionNode';
export default ConditionNode;
