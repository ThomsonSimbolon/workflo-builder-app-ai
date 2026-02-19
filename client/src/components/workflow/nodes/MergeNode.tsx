import { memo } from 'react';
import { Handle, Position, NodeProps } from 'reactflow';
import { Merge } from 'lucide-react';
import BaseNode from './BaseNode';
import { useAppSelector } from '@/lib/store/hooks';

const MergeNode = memo(({ id, data, selected, isConnectable }: NodeProps) => {
  const status = useAppSelector((state) => state.execution.nodeStatuses[id]);
  const mode = data.config?.mode || 'wait_all';

  return (
    <BaseNode
      title={data.label || 'Merge'}
      icon={Merge}
      selected={selected}
      status={status}
      isConnectable={isConnectable}
    >
      {/* Additional input handles for multiple branches */}
      <Handle
        type="target"
        position={Position.Top}
        id="input-b"
        style={{ left: '35%' }}
        isConnectable={isConnectable}
        className="!bg-violet-400 !w-3 !h-3 !-top-1.5 !border-2 !border-slate-900"
      />
      <Handle
        type="target"
        position={Position.Top}
        id="input-c"
        style={{ left: '65%' }}
        isConnectable={isConnectable}
        className="!bg-violet-400 !w-3 !h-3 !-top-1.5 !border-2 !border-slate-900"
      />
      <div className="text-xs text-slate-500">
        {mode === 'wait_all' ? 'Wait for all branches' : 'First branch wins'}
      </div>
    </BaseNode>
  );
});

MergeNode.displayName = 'MergeNode';
export default MergeNode;
