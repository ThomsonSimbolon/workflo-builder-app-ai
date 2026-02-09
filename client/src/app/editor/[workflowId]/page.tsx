'use client';

import React from 'react';
import Sidebar from '@/components/workflow/sidebar/Sidebar';
import WorkflowCanvas from '@/components/workflow/canvas/WorkflowCanvas';
import InspectorPanel from '@/components/workflow/inspector/InspectorPanel';
import ExecutionLogsPanel from '@/components/workflow/panels/ExecutionLogsPanel';
import ExecutionHistoryPanel from '@/components/workflow/panels/ExecutionHistoryPanel';
import Header from '@/components/workflow/Header';
import Modal from '@/components/ui/Modal'; // Import the new Modal
import { useAppDispatch, useAppSelector } from '@/lib/store/hooks';
import { startExecution } from '@/lib/store/slices/executionSlice';
import { toggleInspector } from '@/lib/store/slices/uiSlice';
import { ReactFlowProvider } from 'reactflow';

export default function EditorPage({ params }: { params: Promise<{ workflowId: string }> }) {
  const { workflowId } = React.use(params);

  const dispatch = useAppDispatch();
  const { inspectorOpen } = useAppSelector((state) => state.ui);
  const [isRunning, setIsRunning] = React.useState(false);
  const [historyOpen, setHistoryOpen] = React.useState(false);
  const [showMiniMap, setShowMiniMap] = React.useState(true);
  const [isLocked, setIsLocked] = React.useState(false);
  const [showControls, setShowControls] = React.useState(true);

  // Modal State
  const [modalOpen, setModalOpen] = React.useState(false);
  const [modalMessage, setModalMessage] = React.useState('');
  const [modalTitle, setModalTitle] = React.useState('Notification');

  const handleRun = async () => {
    try {
      setIsRunning(true);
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
        let errorMessage = 'Failed to trigger execution';
        try {
            const errorData = await response.json();
            errorMessage = errorData.message || errorData.error || errorMessage;
        } catch (e) {
            // If response is not JSON (e.g., 500 HTML page), keep default message
            console.warn('Non-JSON error response from server');
        }
        throw new Error(errorMessage);
      }

      const result = await response.json();
      console.log('Execution triggered:', result);
      
      dispatch(startExecution(result.executionId));
      
      // Optional: Show success message? For now, we see Logs.
    } catch (error: any) {
      console.error('Error running workflow:', error);
      setModalTitle('Execution Failed');
      setModalMessage(error.message || 'Failed to start workflow execution');
      setModalOpen(true);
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

      {/* Alert Modal */}
      <Modal 
        isOpen={modalOpen} 
        onClose={() => setModalOpen(false)} 
        title={modalTitle}
      >
        <p>{modalMessage}</p>
      </Modal>

    </div>
    </ReactFlowProvider>
  );
}
