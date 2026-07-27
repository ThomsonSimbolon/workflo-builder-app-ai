'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import Sidebar from '@/components/workflow/sidebar/Sidebar';
import WorkflowCanvas from '@/components/workflow/canvas/WorkflowCanvas';
import InspectorPanel from '@/components/workflow/inspector/InspectorPanel';
import ExecutionLogsPanel from '@/components/workflow/panels/ExecutionLogsPanel';
import ExecutionHistoryPanel from '@/components/workflow/panels/ExecutionHistoryPanel';
import Header from '@/components/workflow/Header';
import Modal from '@/components/ui/Modal';
import { useAppDispatch, useAppSelector } from '@/lib/store/hooks';
import { startExecution } from '@/lib/store/slices/executionSlice';
import { setWorkflow, setCurrentVersion } from '@/lib/store/slices/workflowSlice';
import { toggleInspector, addToast } from '@/lib/store/slices/uiSlice';
import { ReactFlowProvider, useReactFlow } from 'reactflow';
import { validateWorkflow } from '@/lib/validateWorkflow';

function parseApiErrorMessage(errorData: any, fallback: string): string {
  if (!errorData) return fallback;
  if (typeof errorData === 'string') return errorData;
  if (typeof errorData.error === 'string') return errorData.error;
  if (errorData.error && typeof errorData.error === 'object') {
    let msg = errorData.error.message || fallback;
    if (Array.isArray(errorData.error.details) && errorData.error.details.length > 0) {
      const details = errorData.error.details.map((d: any) => `${d.field ? d.field + ': ' : ''}${d.message}`).join(', ');
      msg += ` (${details})`;
    }
    return msg;
  }
  if (typeof errorData.message === 'string') return errorData.message;
  return fallback;
}

function EditorContent({ workflowId }: { workflowId: string }) {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { getNodes, getEdges } = useReactFlow();
  const { inspectorOpen } = useAppSelector((state) => state.ui);
  const { currentWorkflow, currentVersion: versionState } = useAppSelector((state) => state.workflow);
  const { user } = useAppSelector((state) => state.auth);

  // Role guard: only ADMIN and EDITOR can access the editor
  React.useEffect(() => {
    if (user && user.role !== 'ADMIN' && user.role !== 'EDITOR') {
      dispatch(addToast({ type: 'error', message: 'You do not have permission to access the editor' }));
      router.replace('/dashboard');
    }
  }, [user, router, dispatch]);
  const [isRunning, setIsRunning] = React.useState(false);
  const [historyOpen, setHistoryOpen] = React.useState(false);
  const [showMiniMap, setShowMiniMap] = React.useState(true);
  const [isLocked, setIsLocked] = React.useState(false);
  const [showControls, setShowControls] = React.useState(true);
  const [isSaving, setIsSaving] = React.useState(false);
  const [activeWorkflowId, setActiveWorkflowId] = React.useState(workflowId);
  const [lastSavedAt, setLastSavedAt] = React.useState<Date | null>(null);
  const undoRedoRef = React.useRef<any>(null);
  // Tick forces re-render so canUndo/canRedo update
  const [, setTick] = React.useState(0);
  const forceUpdate = () => setTick((t) => t + 1);

  // Create Modal for /editor/new
  const [showCreateModal, setShowCreateModal] = React.useState(workflowId === 'new');
  const [newName, setNewName] = React.useState('');
  const [newDescription, setNewDescription] = React.useState('');
  const [creating, setCreating] = React.useState(false);

  // Loaded definition for initial canvas data
  const [loadedDefinition, setLoadedDefinition] = React.useState<any>(null);
  const [loadingWorkflow, setLoadingWorkflow] = React.useState(workflowId !== 'new');

  const reactFlowInstance = useReactFlow();

  // ─── Load workflow from backend on mount ───
  React.useEffect(() => {
    const fetchWorkflow = async () => {
      if (workflowId === 'new') return;
      try {
        const token = localStorage.getItem('token');
        const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5065';
        
        // Fetch workflow details
        const res = await fetch(`${API_BASE_URL}/api/workflows/${workflowId}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) throw new Error('Failed to load workflow');
        const data = await res.json();

        dispatch(setWorkflow(data.workflow));

        // Use draftVersion from getWorkflow response
        if (data.draftVersion) {
          dispatch(setCurrentVersion(data.draftVersion));
          if (data.draftVersion.definition && data.draftVersion.definition.nodes) {
            setLoadedDefinition(data.draftVersion.definition);
          }
        }
      } catch (error) {
        console.error('Failed to load workflow:', error);
      } finally {
        setLoadingWorkflow(false);
      }
    };

    fetchWorkflow();
  }, [workflowId, dispatch]);

  // ─── Create workflow (for /editor/new) ───
  const handleCreateNew = async () => {
    if (!newName.trim()) return;
    setCreating(true);
    try {
      const token = localStorage.getItem('token');
      const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5065';
      const res = await fetch(`${API_BASE_URL}/api/workflows`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ name: newName.trim(), description: newDescription.trim() }),
      });
      if (!res.ok) throw new Error('Failed to create workflow');
      const data = await res.json();
      dispatch(setWorkflow(data.workflow));
      if (data.currentVersion) dispatch(setCurrentVersion(data.currentVersion));
      setActiveWorkflowId(data.workflow.id);
      setShowCreateModal(false);
      // Replace URL so Save uses the real ID
      router.replace(`/editor/${data.workflow.id}`);
    } catch (err) {
      console.error('Failed to create workflow:', err);
    } finally {
      setCreating(false);
    }
  };

  // ─── Save handler ───
  const handleSave = async () => {
    if (activeWorkflowId === 'new') {
      setShowCreateModal(true);
      return;
    }
    try {
      setIsSaving(true);
      const token = localStorage.getItem('token');
      const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5065';

      // Get current nodes/edges from React Flow
      const nodes = reactFlowInstance.getNodes();
      const edges = reactFlowInstance.getEdges();

      const definition = {
        nodes: nodes.map((n) => ({
          id: n.id,
          type: n.type || 'action',
          position: n.position,
          data: n.data,
        })),
        edges: edges.map((e) => ({
          id: e.id,
          source: e.source,
          target: e.target,
          sourceHandle: e.sourceHandle || null,
          targetHandle: e.targetHandle || null,
        })),
      };

      const res = await fetch(`${API_BASE_URL}/api/workflows/${activeWorkflowId}/version`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ definition }),
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(parseApiErrorMessage(errorData, 'Failed to save'));
      }

      const result = await res.json();
      dispatch(addToast({
        type: 'success',
        title: 'Saved',
        message: 'Workflow saved successfully!',
      }));
      setLastSavedAt(new Date());

      if (result.version) {
        dispatch(setCurrentVersion(result.version));
      }
    } catch (error: any) {
      console.error('Save failed:', error);
      dispatch(addToast({
        type: 'error',
        title: 'Save Failed',
        message: error.message || 'Failed to save workflow',
      }));
    } finally {
      setIsSaving(false);
    }
  };

  // ─── Publish handler ───
  const handlePublish = async () => {
    try {
      const token = localStorage.getItem('token');
      const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5065';

      const res = await fetch(`${API_BASE_URL}/api/workflows/${activeWorkflowId}/publish`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(parseApiErrorMessage(errorData, 'Failed to publish'));
      }

      const result = await res.json();
      dispatch(addToast({
        type: 'success',
        title: 'Published',
        message: `Workflow published as v${result.activeVersion?.versionNumber || '?'}!`,
      }));

      // Re-fetch versions to update state
      const versionsRes = await fetch(`${API_BASE_URL}/api/workflows/${workflowId}/versions`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (versionsRes.ok) {
        const versions = await versionsRes.json();
        const draft = versions.find((v: any) => v.status === 'DRAFT');
        if (draft) dispatch(setCurrentVersion(draft));
      }
    } catch (error: any) {
      console.error('Publish failed:', error);
      dispatch(addToast({
        type: 'error',
        title: 'Publish Failed',
        message: error.message || 'Failed to publish workflow',
      }));
    }
  };

  // ─── Run handler ───
  const handleRun = async () => {
    // Pre-run validation
    const rfNodes = getNodes();
    const rfEdges = getEdges();
    const validation = validateWorkflow(rfNodes, rfEdges);

    if (!validation.valid) {
      const errorMessages = validation.errors.map((e) => `• [${e.nodeLabel}] ${e.message}`).join('\n');
      dispatch(addToast({
        type: 'error',
        title: 'Validation Failed',
        message: `Fix ${validation.errors.length} error(s) before running:\n${errorMessages}`,
      }));
      return;
    }

    if (validation.warnings.length > 0) {
      dispatch(addToast({
        type: 'warning',
        title: 'Validation Warnings',
        message: `${validation.warnings.length} warning(s) found. Proceeding anyway.`,
      }));
    }

    try {
      setIsRunning(true);
      const token = localStorage.getItem('token'); 
      
      const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5065';
      const response = await fetch(`${API_BASE_URL}/api/executions/${activeWorkflowId}/trigger`, {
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
            errorMessage = parseApiErrorMessage(errorData, errorMessage);
        } catch (e) {
            console.warn('Non-JSON error response from server');
        }
        throw new Error(errorMessage);
      }

      const result = await response.json();
      console.log('Execution triggered:', result);
      
      dispatch(startExecution(result.executionId));
    } catch (error: any) {
      console.error('Error running workflow:', error);
      dispatch(addToast({
        type: 'error',
        title: 'Execution Failed',
        message: error.message || 'Failed to start workflow execution',
      }));
    } finally {
      setIsRunning(false);
    }
  };

  if (loadingWorkflow) {
    return (
      <div className="flex h-screen items-center justify-center bg-slate-950 text-slate-400">
        Loading workflow...
      </div>
    );
  }

  return (
    <div className="flex h-screen flex-col bg-slate-950 text-slate-200 overflow-hidden">
      {/* Top Header */}
      <Header 
        workflowId={workflowId}
        title={currentWorkflow?.name || 'Untitled Workflow'}
        onRun={handleRun}
        isRunning={isRunning}
        onSave={handleSave}
        isSaving={isSaving}
        onPublish={handlePublish}
        onUndo={() => { undoRedoRef.current?.undo(); forceUpdate(); }}
        onRedo={() => { undoRedoRef.current?.redo(); forceUpdate(); }}
        canUndo={undoRedoRef.current?.canUndo?.() ?? false}
        canRedo={undoRedoRef.current?.canRedo?.() ?? false}
        lastSavedAt={lastSavedAt}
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
              initialDefinition={loadedDefinition}
              undoRedoRef={undoRedoRef}
          />
          <ExecutionLogsPanel />
        </main>
        
      <InspectorPanel />
    </div>

    {/* Create Workflow Modal (for /editor/new) */}
    <Modal isOpen={showCreateModal} onClose={() => showCreateModal && workflowId === 'new' ? undefined : setShowCreateModal(false)} title="Create New Workflow">
      <div className="space-y-4">
        <div>
          <label className="mb-1.5 block text-sm font-medium text-slate-300">
            Workflow Name <span className="text-red-400">*</span>
          </label>
          <input
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="e.g. User Onboarding Flow"
            className="w-full rounded-lg border border-white/10 bg-slate-800/50 px-3 py-2 text-sm text-white placeholder-slate-500 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors"
            autoFocus
            onKeyDown={(e) => e.key === 'Enter' && handleCreateNew()}
          />
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-medium text-slate-300">
            Description <span className="text-slate-500">(optional)</span>
          </label>
          <textarea
            value={newDescription}
            onChange={(e) => setNewDescription(e.target.value)}
            placeholder="Describe what this workflow does..."
            rows={3}
            className="w-full rounded-lg border border-white/10 bg-slate-800/50 px-3 py-2 text-sm text-white placeholder-slate-500 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors resize-none"
          />
        </div>
        <div className="flex justify-end gap-3 pt-2">
          <button
            onClick={handleCreateNew}
            disabled={!newName.trim() || creating}
            className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-500 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {creating ? 'Creating...' : 'Create & Open Editor'}
          </button>
        </div>
      </div>
    </Modal>
  </div>
  );
}

export default function EditorPage({ params }: { params: Promise<{ workflowId: string }> }) {
  const { workflowId } = React.use(params);

  return (
    <ReactFlowProvider>
      <EditorContent workflowId={workflowId} />
    </ReactFlowProvider>
  );
}
