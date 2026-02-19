import { memo } from 'react';
import { NodeProps } from 'reactflow';
import { RefreshCw } from 'lucide-react';
import BaseNode from './BaseNode';
import { useAppSelector } from '@/lib/store/hooks';

const WhileLoopNode = memo(({ id, data, selected }: NodeProps) => {
  const status = useAppSelector((state) => state.execution.nodeStatuses[id]);
  const maxIterations = data.config?.maxIterations || 100;

  return (
    <BaseNode
      title={data.label || 'While Loop'}
      icon={RefreshCw}
      selected={selected}
      status={status}
      isConnectable={true}
    >
      <div className="text-xs text-slate-500">
        Max: <span className="text-amber-400 font-mono">{maxIterations}</span> iterations
      </div>
    </BaseNode>
  );
});

WhileLoopNode.displayName = 'WhileLoopNode';
export default WhileLoopNode;
