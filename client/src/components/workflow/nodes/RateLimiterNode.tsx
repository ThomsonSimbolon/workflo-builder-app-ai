import { memo } from 'react';
import { NodeProps } from 'reactflow';
import { Gauge } from 'lucide-react';
import BaseNode from './BaseNode';
import { useAppSelector } from '@/lib/store/hooks';

const RateLimiterNode = memo(({ id, data, selected }: NodeProps) => {
  const status = useAppSelector((state) => state.execution.nodeStatuses[id]);
  const maxRequests = data.config?.maxRequests || 10;
  const windowMs = data.config?.windowMs || 1000;

  return (
    <BaseNode
      title={data.label || 'Rate Limiter'}
      icon={Gauge}
      selected={selected}
      status={status}
      isConnectable={true}
    >
      <div className="text-xs text-slate-500">
        <span className="text-rose-400 font-mono">{maxRequests}</span> req / {(windowMs / 1000).toFixed(0)}s
      </div>
    </BaseNode>
  );
});

RateLimiterNode.displayName = 'RateLimiterNode';
export default RateLimiterNode;
