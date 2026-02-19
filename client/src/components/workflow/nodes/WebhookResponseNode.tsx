import { memo } from 'react';
import { NodeProps } from 'reactflow';
import { Reply } from 'lucide-react';
import BaseNode from './BaseNode';
import { useAppSelector } from '@/lib/store/hooks';

const WebhookResponseNode = memo(({ id, data, selected }: NodeProps) => {
  const status = useAppSelector((state) => state.execution.nodeStatuses[id]);
  const statusCode = data.config?.statusCode || 200;

  return (
    <BaseNode
      title={data.label || 'Webhook Response'}
      icon={Reply}
      selected={selected}
      status={status}
      isConnectable={true}
    >
      <div className="text-xs text-slate-500">
        Responds with <span className="text-emerald-400 font-mono font-bold">{statusCode}</span>
      </div>
    </BaseNode>
  );
});

WebhookResponseNode.displayName = 'WebhookResponseNode';
export default WebhookResponseNode;
