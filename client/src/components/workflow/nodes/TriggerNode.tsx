import { memo } from 'react';
import { Handle, Position, NodeProps } from 'reactflow';
import { Zap } from 'lucide-react';
import BaseNode from './BaseNode';
import { useAppSelector } from '@/lib/store/hooks';

const TriggerNode = memo(({ id, data, selected }: NodeProps) => {
  const status = useAppSelector((state) => state.execution.nodeStatuses[id]);

  return (
    <BaseNode
      title={data.label || 'Webhooks'}
      icon={Zap}
      selected={selected}
      status={status}
      isConnectable={true}
    >
      <div className="text-xs text-slate-500">
        Triggers on HTTP POST
      </div>
      {/* Trigger only has output */}
      <Handle
        type="source"
        position={Position.Bottom}
        className="!bg-blue-500 !w-3 !h-3 !-bottom-1.5"
      />
    </BaseNode>
  );
});

TriggerNode.displayName = 'TriggerNode';
export default TriggerNode;
