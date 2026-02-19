import { memo } from 'react';
import { NodeProps } from 'reactflow';
import { Variable } from 'lucide-react';
import BaseNode from './BaseNode';
import { useAppSelector } from '@/lib/store/hooks';

const SetVariableNode = memo(({ id, data, selected }: NodeProps) => {
  const status = useAppSelector((state) => state.execution.nodeStatuses[id]);
  const varName = data.config?.variableName || '';

  return (
    <BaseNode
      title={data.label || 'Set Variable'}
      icon={Variable}
      selected={selected}
      status={status}
      isConnectable={true}
    >
      <div className="text-xs text-slate-500">
        {varName ? <><span className="text-amber-400 font-mono">{varName}</span> = ...</> : 'Sets a workflow variable'}
      </div>
    </BaseNode>
  );
});

SetVariableNode.displayName = 'SetVariableNode';
export default SetVariableNode;
