import { memo } from 'react';
import { NodeProps } from 'reactflow';
import { Hourglass } from 'lucide-react';
import BaseNode from './BaseNode';
import { useAppSelector } from '@/lib/store/hooks';

const WaitEventNode = memo(({ id, data, selected }: NodeProps) => {
  const status = useAppSelector((state) => state.execution.nodeStatuses[id]);
  const eventName = data.config?.eventName || '';

  return (
    <BaseNode
      title={data.label || 'Wait for Event'}
      icon={Hourglass}
      selected={selected}
      status={status}
      isConnectable={true}
    >
      <div className="text-xs text-slate-500">
        {eventName ? `Waiting: ${eventName}` : 'Pauses until external event'}
      </div>
    </BaseNode>
  );
});

WaitEventNode.displayName = 'WaitEventNode';
export default WaitEventNode;
