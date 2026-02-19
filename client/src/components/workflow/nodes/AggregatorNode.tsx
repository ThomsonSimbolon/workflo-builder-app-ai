import { memo } from 'react';
import { NodeProps } from 'reactflow';
import { Layers } from 'lucide-react';
import BaseNode from './BaseNode';
import { useAppSelector } from '@/lib/store/hooks';

const AggregatorNode = memo(({ id, data, selected }: NodeProps) => {
  const status = useAppSelector((state) => state.execution.nodeStatuses[id]);
  const mode = data.config?.mode || 'array';

  return (
    <BaseNode
      title={data.label || 'Aggregator'}
      icon={Layers}
      selected={selected}
      status={status}
      isConnectable={true}
    >
      <div className="text-xs text-slate-500">
        Mode: <span className="text-violet-400">{mode}</span>
      </div>
    </BaseNode>
  );
});

AggregatorNode.displayName = 'AggregatorNode';
export default AggregatorNode;
