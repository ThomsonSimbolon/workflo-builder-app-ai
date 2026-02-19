import { memo } from 'react';
import { NodeProps } from 'reactflow';
import { CalendarClock } from 'lucide-react';
import BaseNode from './BaseNode';
import { useAppSelector } from '@/lib/store/hooks';

const ScheduleTimerNode = memo(({ id, data, selected }: NodeProps) => {
  const status = useAppSelector((state) => state.execution.nodeStatuses[id]);
  const cron = data.config?.cron || '';

  return (
    <BaseNode
      title={data.label || 'Schedule Timer'}
      icon={CalendarClock}
      selected={selected}
      status={status}
      isConnectable={true}
    >
      <div className="text-xs text-slate-500">
        {cron ? <span className="font-mono text-amber-400">{cron}</span> : 'Cron-based timer'}
      </div>
    </BaseNode>
  );
});

ScheduleTimerNode.displayName = 'ScheduleTimerNode';
export default ScheduleTimerNode;
