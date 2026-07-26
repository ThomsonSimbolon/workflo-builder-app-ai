'use client';

import { memo } from 'react';
import { NodeProps } from 'reactflow';
import { Activity } from 'lucide-react';
import BaseNode from './BaseNode';
import { useAppSelector } from '@/lib/store/hooks';

const ActionNode = memo(({ id, data, selected }: NodeProps) => {
  const status = useAppSelector((state) => state.execution.nodeStatuses[id]);

  return (
    <BaseNode
      id={id}
      title={data.label || 'Action'}
      icon={Activity}
      category="action"
      selected={selected}
      status={status}
      isConnectable={true}
    >
      <div className="text-xs text-slate-500">
        Takes input and produces output
      </div>
    </BaseNode>
  );
});

ActionNode.displayName = 'ActionNode';
export default ActionNode;
