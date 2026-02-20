import React, { useState, useRef, useEffect } from 'react';
import { BaseEdge, EdgeLabelRenderer, EdgeProps, getBezierPath, useReactFlow } from 'reactflow';
import { useTakeSnapshot } from './UndoRedoContext';
import { Plus, Zap, Activity, GitBranch, Timer, ArrowRightLeft, Shuffle, ListOrdered, AlertTriangle, Workflow, Merge, GitFork, Reply, Filter, Layers, Variable, Hourglass, FileCode2, Bell, CalendarClock, UserCheck, RefreshCw, Archive, Gauge } from 'lucide-react';

const insertNodeTypes = [
  { type: 'action', label: 'Action', icon: Activity },
  { type: 'condition', label: 'Condition', icon: GitBranch },
  { type: 'delay', label: 'Delay', icon: Timer },
  { type: 'transform', label: 'Transform', icon: ArrowRightLeft },
  { type: 'switch', label: 'Switch', icon: Shuffle },
  { type: 'iterator', label: 'For Each', icon: ListOrdered },
  { type: 'error_handler', label: 'Error Handler', icon: AlertTriangle },
  { type: 'sub_workflow', label: 'Sub-Workflow', icon: Workflow },
  { type: 'merge', label: 'Merge', icon: Merge },
  { type: 'parallel', label: 'Parallel', icon: GitFork },
  { type: 'webhook_response', label: 'Webhook Response', icon: Reply },
  { type: 'filter', label: 'Filter', icon: Filter },
  { type: 'aggregator', label: 'Aggregator', icon: Layers },
  { type: 'set_variable', label: 'Set Variable', icon: Variable },
  { type: 'wait_event', label: 'Wait for Event', icon: Hourglass },
  { type: 'code', label: 'Code', icon: FileCode2 },
  { type: 'notification', label: 'Notification', icon: Bell },
  { type: 'schedule_timer', label: 'Schedule Timer', icon: CalendarClock },
  { type: 'approval', label: 'Human Approval', icon: UserCheck },
  { type: 'while_loop', label: 'While Loop', icon: RefreshCw },
  { type: 'cache', label: 'Cache', icon: Archive },
  { type: 'rate_limiter', label: 'Rate Limiter', icon: Gauge },
];

export default function CustomEdge({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  source,
  target,
  style = {},
  markerEnd,
  data,
}: EdgeProps) {
  const { setEdges, setNodes } = useReactFlow();
  const takeSnapshot = useTakeSnapshot();
  const [showMenu, setShowMenu] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const [edgePath, labelX, labelY] = getBezierPath({
    sourceX,
    sourceY,
    sourcePosition,
    targetX,
    targetY,
    targetPosition,
  });

  const isRunning = data?.isRunning;

  // Close menu on outside click
  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setShowMenu(false);
      }
    };
    if (showMenu) document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [showMenu]);

  const onInsertNode = (type: string, label: string) => {
    // Take snapshot for undo/redo support
    if (takeSnapshot) takeSnapshot();
    const newNodeId = `${type}-${Date.now()}`;
    const midX = (sourceX + targetX) / 2;
    const midY = (sourceY + targetY) / 2;

    // Add the new node at the midpoint
    setNodes((nds) => [
      ...nds,
      {
        id: newNodeId,
        type,
        position: { x: midX - 128, y: midY - 30 },
        data: { label },
      },
    ]);

    // Rewire edges: remove old edge, add source→newNode and newNode→target
    setEdges((eds) => {
      const filtered = eds.filter((e) => e.id !== id);
      return [
        ...filtered,
        {
          id: `e-${source}-${newNodeId}`,
          source: source,
          target: newNodeId,
          type: 'custom',
          animated: true,
        },
        {
          id: `e-${newNodeId}-${target}`,
          source: newNodeId,
          target: target,
          type: 'custom',
          animated: true,
        },
      ];
    });

    setShowMenu(false);
  };

  return (
    <>
      <BaseEdge 
        path={edgePath} 
        markerEnd={markerEnd} 
        style={{
          ...style,
          strokeWidth: 2,
          stroke: isRunning ? '#3b82f6' : '#64748b',
          strokeDasharray: isRunning ? '5' : undefined,
          animation: isRunning ? 'dashdraw 0.5s linear infinite' : undefined,
        }} 
      />
      
      {/* Edge Label with (+) Button & Insert Menu */}
      {!isRunning && (
        <EdgeLabelRenderer>
          <div
            ref={menuRef}
            style={{
              position: 'absolute',
              transform: `translate(-50%, -50%) translate(${labelX}px,${labelY}px)`,
              fontSize: 12,
              pointerEvents: 'all',
            }}
            className="nodrag nopan"
          >
            <button
              className="flex h-5 w-5 items-center justify-center rounded-full bg-slate-900 border border-slate-700 text-slate-400 hover:text-white hover:border-blue-500 hover:bg-blue-500 transition-all shadow-sm z-50 cursor-pointer"
              onClick={(e) => { e.stopPropagation(); setShowMenu(!showMenu); }}
              title="Insert Node"
            >
              <Plus className="h-3 w-3" />
            </button>

            {/* Insert Node Dropdown */}
            {showMenu && (
              <div className="absolute left-1/2 top-full mt-2 -translate-x-1/2 w-48 rounded-lg border border-white/10 bg-slate-900 shadow-2xl z-[100] py-1 overflow-hidden">
                <div className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-500 border-b border-white/5">
                  Insert Node
                </div>
                {insertNodeTypes.map(({ type, label, icon: Icon }) => (
                  <button
                    key={type}
                    onClick={(e) => { e.stopPropagation(); onInsertNode(type, label); }}
                    className="flex w-full items-center gap-2.5 px-3 py-2 text-xs text-slate-300 hover:bg-blue-500/20 hover:text-white transition-colors"
                  >
                    <Icon className="h-3.5 w-3.5 text-blue-400" />
                    {label}
                  </button>
                ))}
              </div>
            )}
          </div>
        </EdgeLabelRenderer>
      )}
    </>
  );
}

