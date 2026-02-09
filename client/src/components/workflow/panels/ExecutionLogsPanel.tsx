'use client';

import React, { useEffect, useRef } from 'react';
import { useAppSelector } from '@/lib/store/hooks';
// import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';

export default function ExecutionLogsPanel() {
  const { logs, status } = useAppSelector((state) => state.execution);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom
  useEffect(() => {
    if (scrollRef.current) {
        scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [logs]);

  if (status === 'IDLE' && logs.length === 0) return null;

  return (
    <div className="absolute bottom-4 left-4 right-4 h-48 bg-slate-900/90 border border-slate-800 rounded-lg shadow-xl backdrop-blur-md flex flex-col z-50 overflow-hidden">
      <div className="flex items-center justify-between px-4 py-2 border-b border-slate-800 bg-slate-900/50">
        <h3 className="text-sm font-semibold text-slate-200 flex items-center gap-2">
          <div className={cn("w-2 h-2 rounded-full", {
            'bg-slate-500': status === 'IDLE',
            'bg-blue-500 animate-pulse': status === 'RUNNING',
            'bg-green-500': status === 'COMPLETED',
            'bg-red-500': status === 'FAILED',
          })} />
          Execution Logs
        </h3>
        <span className="text-xs text-slate-500">
            {status}
        </span>
      </div>
      
      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-4 space-y-1 font-mono text-xs"
      >
        {logs.length === 0 && (
            <div className="text-slate-500 italic">Waiting for execution...</div>
        )}
        {logs.map((log, index) => (
          <div key={index} className="flex gap-2 text-slate-300">
            <span className="text-slate-500 shrink-0">
                {new Date(log.timestamp).toLocaleTimeString()}
            </span>
            <span>{log.message}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
