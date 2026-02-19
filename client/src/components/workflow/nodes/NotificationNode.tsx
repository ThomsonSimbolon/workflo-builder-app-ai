import { memo } from 'react';
import { NodeProps } from 'reactflow';
import { Bell } from 'lucide-react';
import BaseNode from './BaseNode';
import { useAppSelector } from '@/lib/store/hooks';

const NotificationNode = memo(({ id, data, selected }: NodeProps) => {
  const status = useAppSelector((state) => state.execution.nodeStatuses[id]);
  const channel = data.config?.channel || 'email';

  return (
    <BaseNode
      title={data.label || 'Notification'}
      icon={Bell}
      selected={selected}
      status={status}
      isConnectable={true}
    >
      <div className="text-xs text-slate-500">
        Send via <span className="text-blue-400 capitalize">{channel}</span>
      </div>
    </BaseNode>
  );
});

NotificationNode.displayName = 'NotificationNode';
export default NotificationNode;
