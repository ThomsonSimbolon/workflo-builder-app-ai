import { memo } from 'react';
import { NodeProps } from 'reactflow';
import { Archive } from 'lucide-react';
import BaseNode from './BaseNode';
import { useAppSelector } from '@/lib/store/hooks';

const CacheNode = memo(({ id, data, selected }: NodeProps) => {
  const status = useAppSelector((state) => state.execution.nodeStatuses[id]);
  const ttl = data.config?.ttl || 300;
  const operation = data.config?.operation || 'get';

  return (
    <BaseNode
      title={data.label || 'Cache'}
      icon={Archive}
      selected={selected}
      status={status}
      isConnectable={true}
    >
      <div className="text-xs text-slate-500">
        <span className="text-blue-400 capitalize">{operation}</span> · TTL: {ttl}s
      </div>
    </BaseNode>
  );
});

CacheNode.displayName = 'CacheNode';
export default CacheNode;
