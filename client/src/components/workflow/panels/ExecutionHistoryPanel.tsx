'use client';

import React, { useEffect, useState } from 'react';
import { useAppDispatch, useAppSelector } from '@/lib/store/hooks';
import { fetchExecutions, startExecution } from '@/lib/store/slices/executionSlice';
import { cn } from '@/lib/utils';
import { Clock, PlayCircle, X, ChevronLeft, Calendar, Zap, Timer, Info } from 'lucide-react';

interface HistoryItem {
  id: string;
  status: string;
  createdAt: string;
  updatedAt?: string;
  triggerType: string;
  context?: any;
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
  const [selectedEntry, setSelectedEntry] = useState<HistoryItem | null>(null);

  useEffect(() => {
    if (workflowId && isOpen) {
        dispatch(fetchExecutions(workflowId));
    }
  }, [dispatch, workflowId, isOpen]);

  // Clear selection when panel closes
  useEffect(() => {
    if (!isOpen) setSelectedEntry(null);
  }, [isOpen]);

  const statusColor = (status: string) => {
    switch (status) {
      case 'COMPLETED': return 'bg-green-500/20 text-green-400 border-green-500/30';
      case 'FAILED': return 'bg-red-500/20 text-red-400 border-red-500/30';
      case 'RUNNING': return 'bg-blue-500/20 text-blue-400 border-blue-500/30';
      case 'PENDING': return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30';
      default: return 'bg-slate-500/20 text-slate-400 border-slate-500/30';
    }
  };

  const getDuration = (entry: HistoryItem) => {
    if (!entry.updatedAt || !entry.createdAt) return '—';
    const ms = new Date(entry.updatedAt).getTime() - new Date(entry.createdAt).getTime();
    if (ms < 1000) return `${ms}ms`;
    if (ms < 60000) return `${(ms / 1000).toFixed(1)}s`;
    return `${Math.floor(ms / 60000)}m ${Math.floor((ms % 60000) / 1000)}s`;
  };

  return (
    <div 
        className={cn(
            "absolute top-0 left-0 h-full w-80 bg-slate-900 border-r border-white/10 shadow-2xl transform transition-transform duration-300 ease-in-out z-40",
            isOpen ? "translate-x-0" : "-translate-x-full"
        )}
    >
      <div className="flex items-center justify-between p-4 border-b border-white/10">
        {selectedEntry ? (
          <button 
            onClick={() => setSelectedEntry(null)}
            className="flex items-center gap-2 text-sm text-slate-300 hover:text-white transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
            Back to History
          </button>
        ) : (
          <h3 className="font-semibold text-slate-200 flex items-center gap-2">
            <Clock className="w-4 h-4" />
            Runs History
          </h3>
        )}
        <button 
            onClick={onClose}
            className="p-1 rounded-md hover:bg-white/10 text-slate-400 hover:text-white transition-colors"
        >
            <X className="w-4 h-4" />
        </button>
      </div>
      
      {selectedEntry ? (
        /* ─── Detail View ─── */
        <div className="p-4 space-y-4 overflow-y-auto h-[calc(100%-57px)] custom-scrollbar">
          {/* Status Badge */}
          <div className={cn("inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold border", statusColor(selectedEntry.status))}>
            <div className={cn("w-2 h-2 rounded-full", {
              'bg-green-400': selectedEntry.status === 'COMPLETED',
              'bg-red-400': selectedEntry.status === 'FAILED',
              'bg-blue-400 animate-pulse': selectedEntry.status === 'RUNNING',
              'bg-yellow-400': selectedEntry.status === 'PENDING',
            })} />
            {selectedEntry.status}
          </div>

          {/* Info Rows */}
          <div className="space-y-3">
            <div className="flex items-center gap-3 text-sm">
              <Info className="w-4 h-4 text-slate-500 shrink-0" />
              <div>
                <div className="text-xs text-slate-500">Execution ID</div>
                <div className="font-mono text-xs text-slate-300 break-all">{selectedEntry.id}</div>
              </div>
            </div>
            <div className="flex items-center gap-3 text-sm">
              <Zap className="w-4 h-4 text-slate-500 shrink-0" />
              <div>
                <div className="text-xs text-slate-500">Trigger Type</div>
                <div className="text-slate-300">{selectedEntry.triggerType}</div>
              </div>
            </div>
            <div className="flex items-center gap-3 text-sm">
              <Calendar className="w-4 h-4 text-slate-500 shrink-0" />
              <div>
                <div className="text-xs text-slate-500">Started At</div>
                <div className="text-slate-300">{new Date(selectedEntry.createdAt).toLocaleString()}</div>
              </div>
            </div>
            <div className="flex items-center gap-3 text-sm">
              <Timer className="w-4 h-4 text-slate-500 shrink-0" />
              <div>
                <div className="text-xs text-slate-500">Duration</div>
                <div className="text-slate-300">{getDuration(selectedEntry)}</div>
              </div>
            </div>
          </div>

          {/* Context */}
          {selectedEntry.context && Object.keys(selectedEntry.context).length > 0 && (
            <div>
              <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Trigger Context</h4>
              <div className="bg-slate-950 p-3 rounded-md border border-white/10 font-mono text-xs text-emerald-400 overflow-x-auto">
                <pre>{JSON.stringify(selectedEntry.context, null, 2)}</pre>
              </div>
            </div>
          )}

          {/* View Live Button */}
          {(selectedEntry.status === 'RUNNING' || selectedEntry.status === 'PENDING') && (
            <button
              onClick={() => {
                dispatch(startExecution(selectedEntry.id));
                setSelectedEntry(null);
              }}
              className="w-full flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-500 transition-colors"
            >
              <PlayCircle className="w-4 h-4" />
              Watch Live
            </button>
          )}
        </div>
      ) : (
        /* ─── List View ─── */
        <div className="flex-1 h-[calc(100%-57px)] overflow-y-auto p-2 space-y-2 custom-scrollbar">
          {history.length === 0 && (
              <div className="text-slate-500 text-sm text-center py-8">
                  No runs recorded yet.
              </div>
          )}
          
          {history.map((run: HistoryItem) => (
            <button
              key={run.id}
              onClick={() => setSelectedEntry(run)}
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
      )}
    </div>
  );
}
