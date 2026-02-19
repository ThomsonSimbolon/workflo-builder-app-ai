import { memo } from 'react';
import { Handle, Position, NodeProps } from 'reactflow';
import { GitFork } from 'lucide-react';
import BaseNode from './BaseNode';
import { useAppSelector } from '@/lib/store/hooks';

const ParallelNode = memo(({ id, data, selected, isConnectable }: NodeProps) => {
  const status = useAppSelector((state) => state.execution.nodeStatuses[id]);
  const branches = data.config?.branches || ['Branch A', 'Branch B'];

  return (
    <BaseNode
      title={data.label || 'Parallel'}
      icon={GitFork}
      selected={selected}
      status={status}
      isConnectable={isConnectable}
    >
      <div className="flex flex-col gap-1">
        {branches.map((branch: string, i: number) => (
          <div key={i} className="flex items-center gap-2">
            <div className="w-1.5 h-1.5 rounded-full bg-cyan-500" />
            <span className="text-xs text-slate-500">{branch}</span>
          </div>
        ))}
      </div>
      {/* Multiple output handles for parallel branches */}
      {branches.map((_: string, i: number) => (
        <Handle
          key={`branch-${i}`}
          type="source"
          position={Position.Bottom}
          id={`branch-${i}`}
          style={{ left: `${((i + 1) / (branches.length + 1)) * 100}%` }}
          isConnectable={isConnectable}
          className="!bg-cyan-500 !w-3 !h-3 !-bottom-1.5 !border-2 !border-slate-900"
        />
      ))}
    </BaseNode>
  );
});

ParallelNode.displayName = 'ParallelNode';
export default ParallelNode;
