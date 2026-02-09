import React, { memo } from 'react';
import { Handle, Position } from 'reactflow';
import { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';
import { NodeExecutionStatus } from '@/lib/store/slices/executionSlice';

interface BaseNodeProps {
  title: string;
  icon: LucideIcon;
  selected?: boolean;
  status?: NodeExecutionStatus;
  children?: React.ReactNode;
  isConnectable?: boolean;
}

const statusColors = {
  PENDING: 'border-slate-700',
  RUNNING: 'border-blue-500 shadow-[0_0_20px_rgba(59,130,246,0.6)] animate-pulse',
  COMPLETED: 'border-green-500 shadow-[0_0_10px_rgba(34,197,94,0.4)]',
  FAILED: 'border-red-500 shadow-[0_0_10px_rgba(239,68,68,0.4)]',
  SKIPPED: 'border-slate-600 opacity-50',
  IDLE: 'border-white/10 hover:border-blue-500/50',
  INVALID: 'border-red-500/50 bg-red-500/5',
};

const BaseNode = memo(({ title, icon: Icon, selected, status = 'IDLE', children, isConnectable }: BaseNodeProps) => {
  return (
    <div
      className={cn(
        'w-64 rounded-xl border bg-slate-900/80 backdrop-blur-md transition-all duration-300',
        status !== 'IDLE' ? statusColors[status] : selected ? 'border-blue-500 shadow-lg' : 'border-white/10 hover:border-white/20'
      )}
    >
      {/* Target Handle (Input) */}
      <Handle
        type="target"
        position={Position.Top}
        isConnectable={isConnectable}
        className="!bg-slate-400 !w-3 !h-3 !-top-1.5 !border-2 !border-slate-900"
      />

      {/* Header */}
      <div className="flex items-center gap-3 border-b border-white/5 p-3 relative">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/5 ring-1 ring-white/10">
          <Icon className="h-4 w-4 text-blue-400" />
        </div>
        <div className="font-medium text-slate-200">{title}</div>
        {status === 'INVALID' && (
            <div className="absolute right-3 top-3 text-red-400 animate-pulse" title="Configuration Missing">
                <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="h-4 w-4"
                >
                    <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" />
                    <path d="M12 9v4" />
                    <path d="M12 17h.01" />
                </svg>
            </div>
        )}
      </div>

      {/* Body */}
      <div className="p-3 text-sm text-slate-400">
        {children}
      </div>

      {/* Source Handle (Output) */}
      <Handle
        type="source"
        position={Position.Bottom}
        isConnectable={isConnectable}
        className="!bg-blue-500 !w-3 !h-3 !-bottom-1.5 !border-2 !border-slate-900"
      />
    </div>
  );
});

BaseNode.displayName = 'BaseNode';
export default BaseNode;
