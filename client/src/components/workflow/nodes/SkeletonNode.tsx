'use client';

import { memo } from 'react';
import { Handle, Position, NodeProps } from 'reactflow';
import { Sparkles, Loader2 } from 'lucide-react';

const SkeletonNode = memo(({ data }: NodeProps) => {
  return (
    <div className="relative min-w-[240px] max-w-[280px] rounded-xl border-2 border-dashed border-purple-500/70 bg-slate-900/80 p-3.5 shadow-[0_0_30px_rgba(168,85,247,0.35)] backdrop-blur-md animate-pulse z-30">
      <Handle
        type="target"
        position={Position.Left}
        className="!h-3 !w-3 !bg-purple-400 !border-2 !border-slate-900"
      />

      <div className="flex items-center gap-2.5 mb-3">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-purple-500/20 text-purple-400">
          <Loader2 className="h-4 w-4 animate-spin text-purple-300" />
        </div>
        <div className="flex flex-col gap-1 flex-1">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-purple-300">
            <Sparkles className="h-3.5 w-3.5 animate-pulse text-purple-400" />
            <span>{data?.label || 'Generating Wireframe...'}</span>
          </div>
          <div className="h-2 w-20 rounded bg-purple-500/30 animate-pulse" />
        </div>
      </div>

      <div className="space-y-2 rounded-lg bg-slate-950/60 p-2.5 border border-purple-500/20">
        <div className="h-2.5 w-full rounded bg-slate-800/80 animate-pulse" />
        <div className="h-2 w-3/4 rounded bg-slate-800/50 animate-pulse" />
      </div>

      <Handle
        type="source"
        position={Position.Right}
        className="!h-3 !w-3 !bg-purple-400 !border-2 !border-slate-900"
      />
    </div>
  );
});

SkeletonNode.displayName = 'SkeletonNode';
export default SkeletonNode;
