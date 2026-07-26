import { memo } from 'react';
import { NodeProps } from 'reactflow';
import { Zap } from 'lucide-react';
import BaseNode from './BaseNode';
import { useAppSelector } from '@/lib/store/hooks';

const TriggerNode = memo(({ id, data, selected }: NodeProps) => {
  const status = useAppSelector((state) => state.execution.nodeStatuses[id]);

  return (
    <BaseNode
      id={id}
      title={data.label || 'Webhooks'}
      icon={Zap}
      category="trigger"
      selected={selected}
      status={status}
      isConnectable={true}
    >
      <div className="text-xs text-slate-500">
        Triggers on HTTP POST
      </div>
    </BaseNode>
  );
});

TriggerNode.displayName = 'TriggerNode';
export default TriggerNode;
