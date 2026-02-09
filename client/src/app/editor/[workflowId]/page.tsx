'use client';

import React from 'react';
import Sidebar from '@/components/workflow/sidebar/Sidebar';
import WorkflowCanvas from '@/components/workflow/canvas/WorkflowCanvas';
import InspectorPanel from '@/components/workflow/inspector/InspectorPanel';
import ExecutionLogsPanel from '@/components/workflow/panels/ExecutionLogsPanel';
import ExecutionHistoryPanel from '@/components/workflow/panels/ExecutionHistoryPanel';
import { ArrowLeft, Play, Save, UploadCloud } from 'lucide-react';
import Link from 'next/link';
import { useAppDispatch, useAppSelector } from '@/lib/store/hooks';
import { startExecution } from '@/lib/store/slices/executionSlice';
import { toggleInspector } from '@/lib/store/slices/uiSlice'; // Import toggle action

import { ReactFlowProvider } from 'reactflow';
import Header from '@/components/workflow/Header';

export default function EditorPage({ params }: { params: Promise<{ workflowId: string }> }) {
  const { workflowId } = React.use(params);

  const dispatch = useAppDispatch();
  const { inspectorOpen } = useAppSelector((state) => state.ui);
  const [isRunning, setIsRunning] = React.useState(false);
  const [historyOpen, setHistoryOpen] = React.useState(false);
  const [showMiniMap, setShowMiniMap] = React.useState(true);
  const [isLocked, setIsLocked] = React.useState(false);
  const [showControls, setShowControls] = React.useState(true);

  const handleRun = async () => {
    try {
      setIsRunning(true);
      // Retrieve token from localStorage (or Redux auth slice if persisted)
      const token = localStorage.getItem('token'); 
      
      const response = await fetch(`http://localhost:3001/api/executions/${workflowId}/trigger`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ data: { source: 'manual-trigger' } })
      });

      if (!response.ok) {
        throw new Error('Failed to trigger execution');
      }

      const result = await response.json();
      console.log('Execution triggered:', result);
      
      // Dispatch startExecution which effectively "selects" this execution for viewing
      // The socket in WorkflowCanvas will pick up the ID and join the room
      dispatch(startExecution(result.executionId));

    } catch (error) {
      console.error('Error running workflow:', error);
      alert('Failed to start workflow execution');
    } finally {
      setIsRunning(false);
    }
  };

  return (
    <ReactFlowProvider>
      <div className="flex h-screen flex-col bg-slate-950 text-slate-200 overflow-hidden">
        {/* Top Header */}
        <Header 
          workflowId={workflowId}
          onRun={handleRun}
          isRunning={isRunning}
          onToggleHistory={() => setHistoryOpen(!historyOpen)}
          isHistoryOpen={historyOpen}
          onToggleMiniMap={() => setShowMiniMap(!showMiniMap)}
          showMiniMap={showMiniMap}
          onToggleLock={() => setIsLocked(!isLocked)}
          isLocked={isLocked}
          onToggleControls={() => setShowControls(!showControls)}
          showControls={showControls}
          onToggleInspector={() => dispatch(toggleInspector())}
          isInspectorOpen={inspectorOpen}
        />

        {/* Main Content Area */}
        <div className="flex flex-1 overflow-hidden">
          <div className="relative flex border-r border-white/10 bg-slate-900/50">
              <Sidebar />
              <ExecutionHistoryPanel 
                workflowId={workflowId} 
                isOpen={historyOpen} 
                onClose={() => setHistoryOpen(false)}
              />
          </div>
          <main className="relative flex-1 bg-slate-950">
            <WorkflowCanvas 
                workflowId={workflowId} 
                showMiniMap={showMiniMap} 
                isLocked={isLocked}
                showControls={showControls}
            />
            <ExecutionLogsPanel />
          </main>
        
        <InspectorPanel />
      </div>
    </div>
    </ReactFlowProvider>
  );
}
