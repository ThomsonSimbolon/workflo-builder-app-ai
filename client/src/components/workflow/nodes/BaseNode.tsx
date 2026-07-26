import React, { memo, useState } from 'react';
import { Handle, Position, useReactFlow } from 'reactflow';
import { LucideIcon, Copy, Trash2, Eye, EyeOff, AlertCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { NodeExecutionStatus } from '@/lib/store/slices/executionSlice';

export type NodeCategory =
  | 'trigger'
  | 'action'
  | 'condition'
  | 'ai'
  | 'transform'
  | 'notification'
  | 'control'
  | 'error';

interface BaseNodeProps {
  id?: string;
  title: string;
  icon: LucideIcon;
  category?: NodeCategory;
  selected?: boolean;
  status?: NodeExecutionStatus;
  children?: React.ReactNode;
  isConnectable?: boolean;
}

const categoryTheme = {
  trigger: {
    headerBg: 'bg-gradient-to-r from-emerald-950/90 via-emerald-900/40 to-slate-900/90 border-b border-emerald-500/20',
    iconBg: 'bg-emerald-500/15 text-emerald-400 ring-1 ring-emerald-500/30 shadow-[0_0_12px_rgba(16,185,129,0.25)]',
    selectedBorder: 'border-emerald-500 shadow-[0_0_25px_rgba(16,185,129,0.45)]',
    handleBg: '!bg-emerald-400 !border-slate-950',
    badge: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
  },
  action: {
    headerBg: 'bg-gradient-to-r from-blue-950/90 via-blue-900/40 to-slate-900/90 border-b border-blue-500/20',
    iconBg: 'bg-blue-500/15 text-blue-400 ring-1 ring-blue-500/30 shadow-[0_0_12px_rgba(59,130,246,0.25)]',
    selectedBorder: 'border-blue-500 shadow-[0_0_25px_rgba(59,130,246,0.45)]',
    handleBg: '!bg-blue-400 !border-slate-950',
    badge: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
  },
  condition: {
    headerBg: 'bg-gradient-to-r from-amber-950/90 via-amber-900/40 to-slate-900/90 border-b border-amber-500/20',
    iconBg: 'bg-amber-500/15 text-amber-400 ring-1 ring-amber-500/30 shadow-[0_0_12px_rgba(245,158,11,0.25)]',
    selectedBorder: 'border-amber-500 shadow-[0_0_25px_rgba(245,158,11,0.45)]',
    handleBg: '!bg-amber-400 !border-slate-950',
    badge: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
  },
  ai: {
    headerBg: 'bg-gradient-to-r from-purple-950/90 via-purple-900/40 to-slate-900/90 border-b border-purple-500/20',
    iconBg: 'bg-purple-500/15 text-purple-400 ring-1 ring-purple-500/30 shadow-[0_0_12px_rgba(168,85,247,0.25)]',
    selectedBorder: 'border-purple-500 shadow-[0_0_25px_rgba(168,85,247,0.45)]',
    handleBg: '!bg-purple-400 !border-slate-950',
    badge: 'bg-purple-500/10 text-purple-400 border-purple-500/20',
  },
  transform: {
    headerBg: 'bg-gradient-to-r from-cyan-950/90 via-cyan-900/40 to-slate-900/90 border-b border-cyan-500/20',
    iconBg: 'bg-cyan-500/15 text-cyan-400 ring-1 ring-cyan-500/30 shadow-[0_0_12px_rgba(6,182,212,0.25)]',
    selectedBorder: 'border-cyan-500 shadow-[0_0_25px_rgba(6,182,212,0.45)]',
    handleBg: '!bg-cyan-400 !border-slate-950',
    badge: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20',
  },
  notification: {
    headerBg: 'bg-gradient-to-r from-rose-950/90 via-rose-900/40 to-slate-900/90 border-b border-rose-500/20',
    iconBg: 'bg-rose-500/15 text-rose-400 ring-1 ring-rose-500/30 shadow-[0_0_12px_rgba(244,63,94,0.25)]',
    selectedBorder: 'border-rose-500 shadow-[0_0_25px_rgba(244,63,94,0.45)]',
    handleBg: '!bg-rose-400 !border-slate-950',
    badge: 'bg-rose-500/10 text-rose-400 border-rose-500/20',
  },
  control: {
    headerBg: 'bg-gradient-to-r from-violet-950/90 via-violet-900/40 to-slate-900/90 border-b border-violet-500/20',
    iconBg: 'bg-violet-500/15 text-violet-400 ring-1 ring-violet-500/30 shadow-[0_0_12px_rgba(139,92,246,0.25)]',
    selectedBorder: 'border-violet-500 shadow-[0_0_25px_rgba(139,92,246,0.45)]',
    handleBg: '!bg-violet-400 !border-slate-950',
    badge: 'bg-violet-500/10 text-violet-400 border-violet-500/20',
  },
  error: {
    headerBg: 'bg-gradient-to-r from-red-950/90 via-red-900/40 to-slate-900/90 border-b border-red-500/20',
    iconBg: 'bg-red-500/15 text-red-400 ring-1 ring-red-500/30 shadow-[0_0_12px_rgba(239,68,68,0.25)]',
    selectedBorder: 'border-red-500 shadow-[0_0_25px_rgba(239,68,68,0.45)]',
    handleBg: '!bg-red-400 !border-slate-950',
    badge: 'bg-red-500/10 text-red-400 border-red-500/20',
  },
};

const statusColors = {
  PENDING: 'border-slate-700',
  RUNNING: 'border-blue-500 shadow-[0_0_25px_rgba(59,130,246,0.7)] animate-pulse',
  COMPLETED: 'border-emerald-500 shadow-[0_0_15px_rgba(16,185,129,0.5)]',
  FAILED: 'border-red-500 shadow-[0_0_15px_rgba(239,68,68,0.5)]',
  SKIPPED: 'border-slate-600 opacity-50',
  IDLE: '',
  INVALID: 'border-red-500/70 bg-red-500/5',
};

function inferCategory(title: string): NodeCategory {
  const t = title.toLowerCase();
  if (t.includes('trigger') || t.includes('webhook') || t.includes('schedule') || t.includes('start')) {
    return 'trigger';
  }
  if (t.includes('condition') || t.includes('switch') || t.includes('filter') || t.includes('branch')) {
    return 'condition';
  }
  if (t.includes('ai') || t.includes('agent') || t.includes('llm') || t.includes('gpt') || t.includes('summariz')) {
    return 'ai';
  }
  if (t.includes('transform') || t.includes('set') || t.includes('aggregator') || t.includes('format')) {
    return 'transform';
  }
  if (t.includes('delay') || t.includes('wait') || t.includes('timer') || t.includes('loop')) {
    return 'control';
  }
  if (t.includes('notify') || t.includes('email') || t.includes('slack') || t.includes('alert')) {
    return 'notification';
  }
  if (t.includes('error')) {
    return 'error';
  }
  return 'action';
}

const BaseNode = memo(({
  id,
  title,
  icon: Icon,
  category,
  selected,
  status = 'IDLE',
  children,
  isConnectable = true,
}: BaseNodeProps) => {
  const reactFlow = useReactFlow();
  const [isDisabled, setIsDisabled] = useState(false);

  const resolvedCategory = category || inferCategory(title);
  const theme = categoryTheme[resolvedCategory];

  const handleDuplicate = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!id || !reactFlow) return;
    const currentNode = reactFlow.getNode(id);
    if (!currentNode) return;

    const newNode = {
      ...currentNode,
      id: `${currentNode.type || 'node'}-${Date.now()}`,
      position: {
        x: currentNode.position.x + 50,
        y: currentNode.position.y + 50,
      },
      selected: true,
    };

    reactFlow.setNodes((nds) => nds.map((n) => ({ ...n, selected: false })).concat(newNode));
  };

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!id || !reactFlow) return;
    reactFlow.setNodes((nds) => nds.filter((n) => n.id !== id));
    reactFlow.setEdges((eds) => eds.filter((e) => e.source !== id && e.target !== id));
  };

  const handleToggleDisable = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsDisabled((prev) => !prev);
  };

  return (
    <div className="relative group">
      {/* Floating Mini Toolbar when Node is Selected */}
      {selected && (
        <div className="absolute -top-13 left-1/2 -translate-x-1/2 z-50 flex items-center gap-1 bg-slate-900/95 backdrop-blur-xl border border-white/20 px-2.5 py-1.5 rounded-full shadow-2xl animate-in fade-in slide-in-from-bottom-2 duration-200 pointer-events-auto">
          <button
            onClick={handleDuplicate}
            title="Duplicate Node"
            className="p-1.5 rounded-full text-slate-300 hover:text-white hover:bg-white/15 transition-all active:scale-95"
          >
            <Copy className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={handleToggleDisable}
            title={isDisabled ? 'Enable Node' : 'Disable Node'}
            className={cn(
              'p-1.5 rounded-full transition-all active:scale-95',
              isDisabled
                ? 'text-amber-400 bg-amber-500/20 hover:bg-amber-500/30'
                : 'text-slate-300 hover:text-white hover:bg-white/15'
            )}
          >
            {isDisabled ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
          </button>
          <div className="w-px h-3.5 bg-white/20 my-auto mx-0.5" />
          <button
            onClick={handleDelete}
            title="Delete Node"
            className="p-1.5 rounded-full text-red-400 hover:text-red-300 hover:bg-red-500/25 transition-all active:scale-95"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Main Node Card */}
      <div
        className={cn(
          'w-64 rounded-xl border bg-slate-900/90 backdrop-blur-xl shadow-lg transition-all duration-300 relative overflow-hidden',
          isDisabled && 'opacity-50 grayscale',
          status !== 'IDLE'
            ? statusColors[status]
            : selected
            ? theme.selectedBorder
            : 'border-white/10 hover:border-white/30 hover:shadow-xl'
        )}
      >
        {/* Input Target Handle */}
        <Handle
          type="target"
          position={Position.Top}
          isConnectable={isConnectable}
          className={cn(
            '!w-3.5 !h-3.5 !-top-1.5 !border-2 transition-transform hover:scale-125',
            theme.handleBg
          )}
        />

        {/* Gradient Header */}
        <div className={cn('flex items-center gap-3 p-3 relative', theme.headerBg)}>
          <div className={cn('flex h-8 w-8 items-center justify-center rounded-lg transition-transform group-hover:scale-105', theme.iconBg)}>
            <Icon className="h-4 w-4" />
          </div>
          <div className="font-semibold text-sm text-slate-100 truncate pr-4">{title}</div>

          {status === 'INVALID' && (
            <div className="absolute right-3 top-3 text-red-400 animate-bounce" title="Configuration Missing">
              <AlertCircle className="h-4 w-4" />
            </div>
          )}
        </div>

        {/* Node Body Content */}
        <div className="p-3 text-xs text-slate-400 leading-relaxed">
          {children}
        </div>

        {/* Output Source Handle */}
        <Handle
          type="source"
          position={Position.Bottom}
          isConnectable={isConnectable}
          className={cn(
            '!w-3.5 !h-3.5 !-bottom-1.5 !border-2 transition-transform hover:scale-125',
            theme.handleBg
          )}
        />
      </div>
    </div>
  );
});

BaseNode.displayName = 'BaseNode';
export default BaseNode;
