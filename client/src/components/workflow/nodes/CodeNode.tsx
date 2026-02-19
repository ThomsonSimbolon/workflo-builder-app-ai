import { memo } from 'react';
import { NodeProps } from 'reactflow';
import { FileCode2 } from 'lucide-react';
import BaseNode from './BaseNode';
import { useAppSelector } from '@/lib/store/hooks';

const CodeNode = memo(({ id, data, selected }: NodeProps) => {
  const status = useAppSelector((state) => state.execution.nodeStatuses[id]);
  const language = data.config?.language || 'javascript';

  return (
    <BaseNode
      title={data.label || 'Code'}
      icon={FileCode2}
      selected={selected}
      status={status}
      isConnectable={true}
    >
      <div className="text-xs text-slate-500">
        Custom <span className="text-emerald-400">{language}</span> code
      </div>
    </BaseNode>
  );
});

CodeNode.displayName = 'CodeNode';
export default CodeNode;
