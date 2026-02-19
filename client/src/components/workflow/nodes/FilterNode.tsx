import { memo } from 'react';
import { NodeProps } from 'reactflow';
import { Filter } from 'lucide-react';
import BaseNode from './BaseNode';
import { useAppSelector } from '@/lib/store/hooks';

const FilterNode = memo(({ id, data, selected }: NodeProps) => {
  const status = useAppSelector((state) => state.execution.nodeStatuses[id]);
  const field = data.config?.field || '';

  return (
    <BaseNode
      title={data.label || 'Filter'}
      icon={Filter}
      selected={selected}
      status={status}
      isConnectable={true}
    >
      <div className="text-xs text-slate-500">
        {field ? `Filter by: ${field}` : 'Filters array items by condition'}
      </div>
    </BaseNode>
  );
});

FilterNode.displayName = 'FilterNode';
export default FilterNode;
