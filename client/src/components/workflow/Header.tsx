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
  ChevronDown, 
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
  Layout
} from 'lucide-react';
import { useReactFlow } from 'reactflow';
import { useAppSelector } from '@/lib/store/hooks';
import { RequirePermission } from '@/lib/rbac/guards';
import { can } from '@/lib/rbac/permissions';

interface HeaderProps {
    workflowId: string;
    title?: string;
    onRun: () => void;
    isRunning: boolean;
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
    title = "New User Onboarding", 
    onRun, 
    isRunning, 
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

  // Version mocking (since we assume backend might not fully support multi-version fetching yet or we want to demo it)
  const versions = ['v1.2 (Draft)', 'v1.1 (Live)', 'v1.0'];
  const [selectedVersion, setSelectedVersion] = React.useState(versions[0]);

  // Sync with Redux if available
  React.useEffect(() => {
    if (currentVersion) {
        // setSelectedVersion(`v${currentVersion.version} (${currentVersion.status})`);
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
              <div className="relative group">
                <button className="flex items-center gap-1 rounded-full bg-blue-500/10 px-2 py-0.5 text-xs font-medium text-blue-400 border border-blue-500/20 hover:bg-blue-500/20 transition-colors">
                  {selectedVersion}
                  <ChevronDown className="h-3 w-3 opacity-50" />
                </button>
                {/* Dropdown */}
                <div className="absolute top-full left-0 mt-2 w-48 bg-slate-800 border border-slate-700 rounded-md shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 overflow-hidden z-50">
                    <div className="py-1">
                        {versions.map((v) => (
                            <button 
                                key={v} 
                                onClick={() => setSelectedVersion(v)}
                                className="w-full text-left px-4 py-2 text-sm text-slate-300 hover:bg-slate-700 hover:text-white transition-colors"
                            >
                                {v}
                            </button>
                        ))}
                    </div>
                </div>
              </div>
            </div>
            <span className="text-xs text-slate-500">Last saved just now</span>
          </div>
        </div>

        {/* Center: Execution Status */}
        <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full border ${statusColors[displayStatus]} transition-all duration-300`}>
            <StatusIcon />
            <span className="text-xs font-medium uppercase tracking-wider">{displayStatus}</span>
        </div>

        {/* Right Controls */}
        <div className="flex items-center gap-3">
          
          {/* Undo/Redo & Zoom Group */}
          <div className="flex items-center bg-white/5 rounded-md border border-white/10 p-1 mr-2 gap-0.5">
            <button className="p-1.5 text-slate-400 hover:text-white hover:bg-white/10 rounded transition-colors" title="Undo">
                <RotateCcw className="h-4 w-4" />
            </button>
            <button className="p-1.5 text-slate-400 hover:text-white hover:bg-white/10 rounded transition-colors" title="Redo">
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

          <RequirePermission resource="workflow" action="write">
            <button className="flex items-center gap-2 rounded-md border border-white/10 bg-white/5 px-3 py-1.5 text-sm font-medium hover:bg-white/10 transition-colors">
              <Save className="h-4 w-4" />
              Save
            </button>
          </RequirePermission>
          
          <RequirePermission resource="workflow" action="publish">
            <button className="flex items-center gap-2 rounded-md border border-blue-500/20 bg-blue-500/10 px-3 py-1.5 text-sm font-medium text-blue-400 hover:bg-blue-500/20 transition-colors">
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
      </header>
  );
}
