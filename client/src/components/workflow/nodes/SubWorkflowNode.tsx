import { memo } from 'react';
import { Handle, Position, NodeProps } from 'reactflow';
import { Workflow } from 'lucide-react';
import BaseNode from './BaseNode';
import { useAppSelector } from '@/lib/store/hooks';

const SubWorkflowNode = memo(({ id, data, selected }: NodeProps) => {
  const status = useAppSelector((state) => state.execution.nodeStatuses[id]);

  return (
    <BaseNode
      title={data.label || 'Sub-Workflow'}
      icon={Workflow}
      selected={selected}
      status={status}
      isConnectable={true}
    >
      <div className="text-xs text-slate-500">
        {data.config?.workflowId
          ? `Runs: ${data.config.workflowName || data.config.workflowId}`
          : 'Select a workflow to run'}
      </div>
    </BaseNode>
  );
});

SubWorkflowNode.displayName = 'SubWorkflowNode';
export default SubWorkflowNode;
