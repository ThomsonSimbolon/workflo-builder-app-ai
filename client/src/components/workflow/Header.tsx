'use client';

import React from 'react';
import Link from 'next/link';
import {
  Home,
  Play,
  Save,
  UploadCloud,
  RotateCcw,
  RotateCw,
  ZoomIn,
  ZoomOut,
  Maximize,
  CheckCircle2,
  AlertCircle,
  Clock,
  Loader2,
  Map,
  Lock,
  Unlock,
  Sliders,
  PanelRightClose,
  PanelRightOpen,
  Layout,
  Download,
  Upload
} from 'lucide-react';
import { useReactFlow } from 'reactflow';
import { useAppSelector } from '@/lib/store/hooks';
import { RequirePermission } from '@/lib/rbac/guards';
import { can } from '@/lib/rbac/permissions';
import { ExportModal } from '@/components/modals/ExportModal';
import { ImportModal } from '@/components/modals/ImportModal';
import TemplateGalleryModal from '@/components/modals/TemplateGalleryModal';
import AIGeneratorModal from '@/components/modals/AIGeneratorModal';
import { Sparkles } from 'lucide-react';

interface HeaderProps {
    workflowId: string;
    title?: string;
    onRun: () => void;
    isRunning: boolean;
    onSave?: () => void;
    isSaving?: boolean;
    onPublish?: () => void;
    onUndo?: () => void;
    onRedo?: () => void;
    canUndo?: boolean;
    canRedo?: boolean;
    lastSavedAt?: Date | null;
    onToggleHistory: () => void;
    isHistoryOpen: boolean;
    onToggleMiniMap: () => void;
    showMiniMap: boolean;
    onToggleLock: () => void;
    isLocked: boolean;
    onToggleControls: () => void;
    showControls: boolean;
    onToggleInspector: () => void;
    isInspectorOpen: boolean;
}

export default function Header({ 
    workflowId, 
    title = "Untitled Workflow", 
    onRun, 
    isRunning, 
    onSave,
    isSaving,
    onPublish,
    onUndo,
    onRedo,
    canUndo,
    canRedo,
    lastSavedAt,
    onToggleHistory, 
    isHistoryOpen, 
    onToggleMiniMap, 
    showMiniMap, 
    onToggleLock, 
    isLocked,
    onToggleControls,
    showControls,
    onToggleInspector,
    isInspectorOpen
}: HeaderProps) {
  const { status: executionStatus } = useAppSelector((state) => state.execution);
  const { currentVersion } = useAppSelector((state) => state.workflow);
  const { user } = useAppSelector((state) => state.auth);

  // Import/Export & Template Modal state
  const [showExportModal, setShowExportModal] = React.useState(false);
  const [showImportModal, setShowImportModal] = React.useState(false);
  const [showTemplateModal, setShowTemplateModal] = React.useState(false);
  const [showAIModal, setShowAIModal] = React.useState(false);
  const reactFlow = useReactFlow();

  // Auto-update "Last saved X ago" every 30s
  const [, setTimeTick] = React.useState(0);
  React.useEffect(() => {
    if (!lastSavedAt) return;
    const interval = setInterval(() => setTimeTick((t) => t + 1), 30000);
    return () => clearInterval(interval);
  }, [lastSavedAt]);

  // Use real version from Redux
  const versionLabel = currentVersion 
    ? `v${currentVersion.versionNumber} (${currentVersion.status})`
    : 'v1 (Draft)';
  const [selectedVersion, setSelectedVersion] = React.useState(versionLabel);

  // Sync version label when Redux updates
  React.useEffect(() => {
    if (currentVersion) {
      setSelectedVersion(`v${currentVersion.versionNumber} (${currentVersion.status})`);
    }
  }, [currentVersion]);



  // ReactFlow hooks (must be inside ReactFlowProvider)
  const reactFlowInstance = useReactFlow();

  const statusColors: Record<string, string> = {
    IDLE: 'bg-slate-800/50 text-slate-400 border-slate-700/50',
    RUNNING: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
    COMPLETED: 'bg-green-500/10 text-green-400 border-green-500/20',
    FAILED: 'bg-red-500/10 text-red-400 border-red-500/20',
  };

  const StatusIcon = () => {
     switch (executionStatus) {
        case 'RUNNING':
            return <Loader2 className="h-3 w-3 animate-spin" />;
        case 'COMPLETED':
            return <CheckCircle2 className="h-3 w-3" />;
        case 'FAILED':
            return <AlertCircle className="h-3 w-3" />;
        default:
            return <Clock className="h-3 w-3" />;
     }
  };
  
  const displayStatus = ['RUNNING', 'COMPLETED', 'FAILED'].includes(executionStatus) ? executionStatus : 'IDLE';

  return (
    <header className="flex h-16 items-center justify-between border-b border-white/10 bg-slate-900/50 backdrop-blur-md px-4 z-50 relative">
        <div className="flex items-center gap-4">
          <Link
            href="/dashboard"
            className="flex h-8 w-8 items-center justify-center rounded-md hover:bg-white/5 transition-colors"
          >
            <Home className="h-4 w-4 text-slate-400" />
          </Link>
          
          <div className="flex flex-col">
            <div className="flex items-center gap-2">
              <h1 className="font-semibold text-white">{title}</h1>
              
              {/* Version Selector */}
                <button className="flex items-center gap-1 rounded-full bg-blue-500/10 px-2 py-0.5 text-xs font-medium text-blue-400 border border-blue-500/20">
                  {selectedVersion}
                </button>

              {/* Execution Status */}
              <div className={`flex items-center gap-1.5 px-2 py-0.5 rounded-full border ${statusColors[displayStatus]} transition-all duration-300`}>
                <StatusIcon />
                <span className="text-xs font-medium uppercase tracking-wider">{displayStatus}</span>
              </div>
            </div>
            <span className="text-xs text-slate-500">
              {lastSavedAt
                ? (() => {
                    const seconds = Math.floor((Date.now() - lastSavedAt.getTime()) / 1000);
                    if (seconds < 10) return 'Last saved just now';
                    if (seconds < 60) return `Last saved ${seconds}s ago`;
                    const minutes = Math.floor(seconds / 60);
                    if (minutes < 60) return `Last saved ${minutes}m ago`;
                    return `Last saved ${Math.floor(minutes / 60)}h ago`;
                  })()
                : 'Not saved yet'}
            </span>
          </div>
        </div>

        {/* Right Controls */}
        <div className="flex items-center gap-3">
          
          {/* Undo/Redo & Zoom Group */}
          <div className="flex items-center bg-white/5 rounded-md border border-white/10 p-1 mr-2 gap-0.5">
            <button 
              onClick={onUndo} 
              disabled={!canUndo}
              className={`p-1.5 rounded transition-colors ${canUndo ? 'text-slate-400 hover:text-white hover:bg-white/10' : 'text-slate-600 cursor-not-allowed'}`} 
              title="Undo"
            >
                <RotateCcw className="h-4 w-4" />
            </button>
            <button 
              onClick={onRedo}
              disabled={!canRedo}
              className={`p-1.5 rounded transition-colors ${canRedo ? 'text-slate-400 hover:text-white hover:bg-white/10' : 'text-slate-600 cursor-not-allowed'}`} 
              title="Redo"
            >
                <RotateCw className="h-4 w-4" />
            </button>
            <div className="w-px h-4 bg-white/10 mx-1" />
            <button 
                onClick={() => reactFlowInstance?.zoomOut()}
                className="p-1.5 text-slate-400 hover:text-white hover:bg-white/10 rounded transition-colors" 
                title="Zoom Out"
            >
                <ZoomOut className="h-4 w-4" />
            </button>
            <button 
                 onClick={() => reactFlowInstance?.zoomIn()}
                className="p-1.5 text-slate-400 hover:text-white hover:bg-white/10 rounded transition-colors" 
                title="Zoom In"
            >
                <ZoomIn className="h-4 w-4" />
            </button>
             <button 
                onClick={() => reactFlowInstance?.fitView()}
                className="p-1.5 text-slate-400 hover:text-white hover:bg-white/10 rounded transition-colors" 
                title="Fit View"
            >
                <Maximize className="h-4 w-4" />
            </button>
            <div className="w-px h-4 bg-white/10 mx-1" />
             <button 
                onClick={onToggleMiniMap}
                className={`p-1.5 rounded transition-colors ${showMiniMap ? 'text-blue-400 bg-blue-500/10' : 'text-slate-400 hover:text-white hover:bg-white/10'}`}
                title="Toggle MiniMap"
            >
                <Map className="h-4 w-4" />
            </button>
            <div className="w-px h-4 bg-white/10 mx-1" />
              <button 
                  onClick={onToggleControls}
                  className={`p-1.5 rounded transition-colors ${showControls ? 'text-blue-400 bg-blue-500/10' : 'text-slate-400 hover:text-white hover:bg-white/10'}`}
                  title="Toggle Floating Controls"
              >
                  <Sliders className="h-4 w-4" />
              </button>
            <div className="w-px h-4 bg-white/10 mx-1" />
                <button 
                  onClick={onToggleLock}
                  className={`p-1.5 rounded transition-colors ${isLocked ? 'text-orange-400 bg-orange-500/10' : 'text-slate-400 hover:text-white hover:bg-white/10'}`}
                  title={isLocked ? "Unlock Workflow" : "Lock Workflow"}
                >
                  {isLocked ? <Lock className="h-4 w-4" /> : <Unlock className="h-4 w-4" />}
              </button>  
          
            <div className="w-px h-4 bg-white/10 mx-1" />  
              <button 
                  onClick={onToggleInspector}
                  className={`p-1.5 rounded transition-colors ${isInspectorOpen ? 'text-blue-400 bg-blue-500/10' : 'text-slate-400 hover:text-white hover:bg-white/10'}`}
                  title={isInspectorOpen ? "Close Inspector" : "Open Inspector"}
              >
                  {isInspectorOpen ? <PanelRightClose className="h-4 w-4" /> : <PanelRightOpen className="h-4 w-4" />}
              </button>
          </div>

          <button
                onClick={onToggleHistory}
                className={`flex items-center gap-2 rounded-md border border-white/10 px-3 py-1.5 text-sm font-medium transition-colors ${isHistoryOpen ? 'bg-blue-500/20 text-blue-400 border-blue-500/30' : 'bg-white/5 hover:bg-white/10 text-slate-300'}`}
          >
            <Clock className="h-4 w-4" />
            History
          </button>

          {/* Import/Export Dropdown */}
          <div className="relative group">
            <button
              className="flex items-center gap-2 rounded-md border border-white/10 px-3 py-1.5 text-sm font-medium bg-white/5 hover:bg-white/10 text-slate-300 transition-colors"
            >
              <Upload className="h-4 w-4" />
              Import
            </button>
            {/* Dropdown Menu */}
            <div className="absolute right-0 top-full mt-1 w-40 bg-slate-800 border border-white/10 rounded-lg shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-50">
              <button
                onClick={() => setShowImportModal(true)}
                className="w-full flex items-center gap-2 px-3 py-2 text-sm text-slate-300 hover:bg-white/5 hover:text-white transition-colors rounded-t-lg"
              >
                <Upload className="h-4 w-4" />
                Import from File
              </button>
              <button
                onClick={() => setShowExportModal(true)}
                className="w-full flex items-center gap-2 px-3 py-2 text-sm text-slate-300 hover:bg-white/5 hover:text-white transition-colors rounded-b-lg"
              >
                <Download className="h-4 w-4" />
                Export to File
              </button>
            </div>
          </div>

          <button
            onClick={() => setShowTemplateModal(true)}
            className="flex items-center gap-1.5 rounded-md border border-amber-500/30 bg-amber-500/10 px-3 py-1.5 text-sm font-medium text-amber-400 hover:bg-amber-500/20 transition-colors shadow-sm"
          >
            <Sparkles className="h-4 w-4 text-amber-400" />
            Templates
          </button>

          <button
            onClick={() => setShowAIModal(true)}
            className="flex items-center gap-1.5 rounded-md border border-purple-500/40 bg-gradient-to-r from-purple-500/20 to-indigo-500/20 px-3 py-1.5 text-sm font-semibold text-purple-300 hover:from-purple-500/30 hover:to-indigo-500/30 transition-all shadow-[0_0_15px_rgba(168,85,247,0.25)]"
          >
            <Sparkles className="h-4 w-4 text-purple-400 animate-pulse" />
            Ask AI
          </button>

          <RequirePermission resource="workflow" action="write">
            <button 
              onClick={onSave}
              disabled={isSaving}
              className={`flex items-center gap-2 rounded-md border border-white/10 bg-white/5 px-3 py-1.5 text-sm font-medium hover:bg-white/10 transition-colors ${isSaving ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              {isSaving ? 'Saving...' : 'Save'}
            </button>
          </RequirePermission>
          
          <RequirePermission resource="workflow" action="publish">
            <button 
              onClick={onPublish}
              className="flex items-center gap-2 rounded-md border border-blue-500/20 bg-blue-500/10 px-3 py-1.5 text-sm font-medium text-blue-400 hover:bg-blue-500/20 transition-colors"
            >
              <UploadCloud className="h-4 w-4" />
              Publish
            </button>
          </RequirePermission>
          
          <div className="h-6 w-px bg-white/10 mx-1" />
          
          {(can(user, 'workflow', 'run') || can(user, 'execution', 'run')) && (
            <button 
                onClick={onRun}
                disabled={isRunning}
                className={`flex items-center gap-2 rounded-md bg-green-600 px-4 py-1.5 text-sm font-medium text-white shadow-[0_0_15px_rgba(22,163,74,0.4)] hover:bg-green-500 transition-all ${isRunning ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
                {isRunning ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                    <Play className="h-4 w-4 fill-current" />
                )}
                {isRunning ? 'Running...' : 'Run'}
            </button>
          )}
        </div>

        {/* Import/Export Modals */}
        <ImportModal
          isOpen={showImportModal}
          onClose={() => setShowImportModal(false)}
          onImportSuccess={(workflowId) => {
            // Optionally navigate to the imported workflow
            console.log('Imported workflow:', workflowId);
          }}
        />

        <ExportModal
          isOpen={showExportModal}
          onClose={() => setShowExportModal(false)}
          workflow={{ id: workflowId, name: title }}
        />

        <TemplateGalleryModal
          isOpen={showTemplateModal}
          onClose={() => setShowTemplateModal(false)}
          onSelectTemplate={(tmpl) => {
            if (reactFlow) {
              reactFlow.setNodes(tmpl.nodes);
              reactFlow.setEdges(tmpl.edges);
            }
          }}
        />

        <AIGeneratorModal
          isOpen={showAIModal}
          onClose={() => setShowAIModal(false)}
          onApplyGraph={(graph) => {
            if (reactFlow && Array.isArray(graph.nodes)) {
              reactFlow.setNodes(graph.nodes);
              reactFlow.setEdges(graph.edges || []);
            }
          }}
        />
      </header>
  );
}
