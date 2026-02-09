'use client';

import React, { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '@/lib/store/hooks';
import { fetchExecutions, startExecution } from '@/lib/store/slices/executionSlice';
import { cn } from '@/lib/utils';
import { Clock, PlayCircle, X } from 'lucide-react';

interface HistoryItem {
  id: string;
  status: string;
  createdAt: string;
  triggerType: string;
}

interface ExecutionHistoryPanelProps {
    workflowId: string;
    isOpen: boolean;
    onClose: () => void;
}

export default function ExecutionHistoryPanel({ workflowId, isOpen, onClose }: ExecutionHistoryPanelProps) {
  const dispatch = useAppDispatch();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { history, executionId } = useAppSelector((state) => (state as any).execution);

  useEffect(() => {
    if (workflowId && isOpen) {
        dispatch(fetchExecutions(workflowId));
    }
  }, [dispatch, workflowId, isOpen]);

  const handleSelectExecution = (id: string) => {
      dispatch(startExecution(id));
  };

  return (
    <div 
        className={cn(
            "absolute top-0 left-0 h-full w-80 bg-slate-900 border-r border-white/10 shadow-2xl transform transition-transform duration-300 ease-in-out z-40",
            isOpen ? "translate-x-0" : "-translate-x-full"
        )}
    >
      <div className="flex items-center justify-between p-4 border-b border-white/10">
        <h3 className="font-semibold text-slate-200 flex items-center gap-2">
            <Clock className="w-4 h-4" />
            Runs History
        </h3>
        <button 
            onClick={onClose}
            className="p-1 rounded-md hover:bg-white/10 text-slate-400 hover:text-white transition-colors"
        >
            <X className="w-4 h-4" />
        </button>
      </div>
      
      <div className="flex-1 h-[calc(100%-57px)] overflow-y-auto p-2 space-y-2 custom-scrollbar">
        {history.length === 0 && (
            <div className="text-slate-500 text-sm text-center py-8">
                No runs recorded yet.
            </div>
        )}
        
        {history.map((run: HistoryItem) => (
          <button
            key={run.id}
            onClick={() => handleSelectExecution(run.id)}
            className={cn(
              "w-full text-left p-3 rounded-lg border transition-all text-sm group",
              executionId === run.id 
                ? "bg-blue-500/20 border-blue-500/50 text-blue-100" 
                : "bg-slate-800/50 border-slate-700 text-slate-400 hover:bg-slate-800 hover:text-slate-200"
            )}
          >
            <div className="flex justify-between items-start mb-1">
                <span className={cn("text-xs font-medium px-1.5 py-0.5 rounded", {
                    'bg-green-500/20 text-green-400': run.status === 'COMPLETED',
                    'bg-red-500/20 text-red-400': run.status === 'FAILED',
                    'bg-blue-500/20 text-blue-400': run.status === 'RUNNING',
                    'bg-yellow-500/20 text-yellow-400': run.status === 'PENDING',
                })}>
                    {run.status}
                </span>
                <span className="text-[10px] text-slate-500 group-hover:text-slate-400 transition-colors">
                    {new Date(run.createdAt).toLocaleTimeString()}
                </span>
            </div>
            <div className="flex items-center gap-2 mt-2">
                <PlayCircle className="w-3 h-3 opacity-50 group-hover:opacity-100 transition-opacity" />
                <span className="truncate text-xs opacity-70 group-hover:opacity-100 font-mono">
                    {run.id.split('-')[0]}...
                </span>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
