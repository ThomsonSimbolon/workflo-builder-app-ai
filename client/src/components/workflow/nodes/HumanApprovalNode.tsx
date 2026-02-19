import { memo } from 'react';
import { NodeProps } from 'reactflow';
import { UserCheck } from 'lucide-react';
import BaseNode from './BaseNode';
import { useAppSelector } from '@/lib/store/hooks';

const HumanApprovalNode = memo(({ id, data, selected }: NodeProps) => {
  const status = useAppSelector((state) => state.execution.nodeStatuses[id]);
  const approver = data.config?.approver || '';

  return (
    <BaseNode
      title={data.label || 'Human Approval'}
      icon={UserCheck}
      selected={selected}
      status={status}
      isConnectable={true}
    >
      <div className="text-xs text-slate-500">
        {approver ? `Approver: ${approver}` : 'Requires manual approval'}
      </div>
    </BaseNode>
  );
});

HumanApprovalNode.displayName = 'HumanApprovalNode';
export default HumanApprovalNode;
