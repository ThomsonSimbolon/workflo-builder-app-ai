import React, { useCallback } from 'react';
import ReactFlow, {
  Background,
  Controls,
  MiniMap,
  useNodesState,
  useEdgesState,
  Connection,
  addEdge,
  Node,
  Edge,
  useReactFlow,
} from 'reactflow';
import 'reactflow/dist/style.css';
import { getSocket } from '@/lib/socket';
import { useUndoRedo } from '@/hooks/useUndoRedo';
import { updateNodeStatus, addLog, finishExecution } from '@/lib/store/slices/executionSlice';
import { useAppDispatch, useAppSelector } from '@/lib/store/hooks';
import { selectNode } from '@/lib/store/slices/nodeSlice';
import TriggerNode from '../nodes/TriggerNode';
import ActionNode from '../nodes/ActionNode';
import ConditionNode from '../nodes/ConditionNode';
import DelayNode from '../nodes/DelayNode';
import TransformNode from '../nodes/TransformNode';
import SwitchNode from '../nodes/SwitchNode';
import IteratorNode from '../nodes/IteratorNode';
import ErrorHandlerNode from '../nodes/ErrorHandlerNode';
import SubWorkflowNode from '../nodes/SubWorkflowNode';
import MergeNode from '../nodes/MergeNode';
import ParallelNode from '../nodes/ParallelNode';
import WebhookResponseNode from '../nodes/WebhookResponseNode';
import FilterNode from '../nodes/FilterNode';
import AggregatorNode from '../nodes/AggregatorNode';
import SetVariableNode from '../nodes/SetVariableNode';
import WaitEventNode from '../nodes/WaitEventNode';
import CodeNode from '../nodes/CodeNode';
import NotificationNode from '../nodes/NotificationNode';
import ScheduleTimerNode from '../nodes/ScheduleTimerNode';
import HumanApprovalNode from '../nodes/HumanApprovalNode';
import WhileLoopNode from '../nodes/WhileLoopNode';
import CacheNode from '../nodes/CacheNode';
import RateLimiterNode from '../nodes/RateLimiterNode';
import SkeletonNode from '../nodes/SkeletonNode';
import CustomEdge from './CustomEdge';
import { UndoRedoProvider } from './UndoRedoContext';
import { MousePointer2 } from 'lucide-react';
import AICopilotBar from '../AICopilotBar';

const nodeTypes = {
  trigger: TriggerNode,
  action: ActionNode,
  condition: ConditionNode,
  delay: DelayNode,
  transform: TransformNode,
  switch: SwitchNode,
  iterator: IteratorNode,
  error_handler: ErrorHandlerNode,
  sub_workflow: SubWorkflowNode,
  merge: MergeNode,
  parallel: ParallelNode,
  webhook_response: WebhookResponseNode,
  filter: FilterNode,
  aggregator: AggregatorNode,
  set_variable: SetVariableNode,
  wait_event: WaitEventNode,
  code: CodeNode,
  notification: NotificationNode,
  schedule_timer: ScheduleTimerNode,
  approval: HumanApprovalNode,
  while_loop: WhileLoopNode,
  cache: CacheNode,
  rate_limiter: RateLimiterNode,
  skeleton: SkeletonNode,
};

// Edge types registration
const edgeTypes = {
  custom: CustomEdge,
};

const initialNodes: Node[] = [
  {
    id: 'trigger-1',
    type: 'trigger',
    position: { x: 250, y: 50 },
    data: { label: 'Start Trigger' },
  },
];

const EmptyState = () => (
    <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-10">
        <div className="flex flex-col items-center gap-4 text-slate-500">
            <div className="h-16 w-16 rounded-full bg-slate-900/50 border-2 border-dashed border-slate-700 flex items-center justify-center">
                <MousePointer2 className="h-8 w-8 text-slate-600" />
            </div>
            <div className="text-center">
                <h3 className="text-lg font-medium text-slate-400">Start building your workflow</h3>
                <p className="text-sm text-slate-600 max-w-xs mt-1">
                    Drag and drop nodes from the sidebar or click the [+] to add a trigger.
                </p>
            </div>
        </div>
    </div>
);

export default function WorkflowCanvas({ workflowId, showMiniMap, isLocked, showControls, initialDefinition, undoRedoRef }: { workflowId?: string; showMiniMap: boolean; isLocked: boolean; showControls: boolean; initialDefinition?: any; undoRedoRef?: React.MutableRefObject<any> }) {
  const dispatch = useAppDispatch();
  const { takeSnapshot, undo, redo, canUndo, canRedo } = useUndoRedo();

  // Use saved definition if available, otherwise default
  const startNodes = React.useMemo(() => {
    if (initialDefinition?.nodes?.length > 0) {
      return initialDefinition.nodes.map((n: any) => ({
        id: n.id,
        type: n.type || 'action',
        position: n.position || { x: 250, y: 50 },
        data: n.data || { label: n.type || 'Node' },
      }));
    }
    return initialNodes;
  }, [initialDefinition]);

  const startEdges = React.useMemo(() => {
    if (initialDefinition?.edges?.length > 0) {
      return initialDefinition.edges.map((e: any) => ({
        id: e.id,
        source: e.source,
        target: e.target,
        sourceHandle: e.sourceHandle || null,
        targetHandle: e.targetHandle || null,
        type: 'custom',
        animated: true,
      }));
    }
    return [];
  }, [initialDefinition]);

  const [nodes, setNodes, onNodesChange] = useNodesState(startNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(startEdges);
  const { executionId, nodeStatuses } = useAppSelector((state) => state.execution);
  const reactFlowInstance = useReactFlow();

  // Snapshot function for undo/redo — must be after nodes/edges declaration
  const snapshotFn = React.useCallback(
    () => takeSnapshot(nodes, edges),
    [takeSnapshot, nodes, edges]
  );

  // Expose undo/redo/delete to parent component via ref
  React.useEffect(() => {
    if (undoRedoRef) {
      undoRedoRef.current = {
        undo: () => undo(nodes, edges, setNodes, setEdges),
        redo: () => redo(nodes, edges, setNodes, setEdges),
        canUndo,
        canRedo,
        deleteSelectedNodes: () => {
          const selectedNodes = nodes.filter((n) => n.selected);
          if (selectedNodes.length === 0) return;
          takeSnapshot(nodes, edges);
          const selectedIds = new Set(selectedNodes.map((n) => n.id));
          setNodes((nds) => nds.filter((n) => !selectedIds.has(n.id)));
          setEdges((eds) => eds.filter((e) => !selectedIds.has(e.source) && !selectedIds.has(e.target)));
        },
        deleteNodeById: (nodeId: string) => {
          takeSnapshot(nodes, edges);
          setNodes((nds) => nds.filter((n) => n.id !== nodeId));
          setEdges((eds) => eds.filter((e) => e.source !== nodeId && e.target !== nodeId));
        },
      };
    }
  }, [undoRedoRef, nodes, edges, setNodes, setEdges, undo, redo, canUndo, canRedo, takeSnapshot]);

  React.useEffect(() => {
    if (!executionId) return;

    const socket = getSocket();
    if (socket) {
        socket.emit('join:execution', executionId);

        socket.on('step:start', (data: { nodeId: string }) => {
            dispatch(updateNodeStatus({ nodeId: data.nodeId, status: 'RUNNING' }));
            dispatch(addLog({ message: `Node ${data.nodeId} started`, timestamp: new Date().toISOString() }));
             // Animate incoming edges?
             setEdges((eds) =>
                eds.map((edge) => {
                    if (edge.target === data.nodeId) {
                        return { ...edge, data: { ...edge.data, isRunning: true }, animated: true };
                    }
                    return edge;
                })
             );
        });

        socket.on('step:complete', (data: { nodeId: string }) => {
            dispatch(updateNodeStatus({ nodeId: data.nodeId, status: 'COMPLETED' }));
            dispatch(addLog({ message: `Node ${data.nodeId} completed`, timestamp: new Date().toISOString() }));
             // Stop animation
             setEdges((eds) =>
                eds.map((edge) => {
                    if (edge.target === data.nodeId) {
                        return { ...edge, data: { ...edge.data, isRunning: false }, animated: false, style: { stroke: '#10b981', strokeWidth: 2 } };
                    }
                    return edge;
                })
             );
        });

        socket.on('execution:complete', () => {
            dispatch(finishExecution('COMPLETED'));
            dispatch(addLog({ message: `Execution completed`, timestamp: new Date().toISOString() }));
        });

         socket.on('execution:failed', (data: { error: string }) => {
            dispatch(finishExecution('FAILED'));
            dispatch(addLog({ message: `Execution failed: ${data.error}`, timestamp: new Date().toISOString() }));
        });
    }

    return () => {
        if (socket) {
            socket.off('step:start');
            socket.off('step:complete');
            socket.off('execution:complete');
            socket.off('execution:failed');
        }
    };
  }, [executionId, dispatch, setEdges]);

  // Update node styles based on status
  React.useEffect(() => {
    setNodes((nds) =>
      nds.map((node) => {
        const status = nodeStatuses[node.id];
        if (!status) return node;

        return {
          ...node,
          style: {
            ...node.style,
            border: status === 'RUNNING' ? '2px solid #3b82f6' :
                    status === 'COMPLETED' ? '2px solid #10b981' :
                    status === 'FAILED' ? '2px solid #ef4444' : undefined,
            boxShadow: status === 'RUNNING' ? '0 0 10px #3b82f6' : undefined,
          },
        };
      })
    );
  }, [nodeStatuses, setNodes]);

  const onConnect = useCallback(
    (params: Connection) => {
      takeSnapshot(nodes, edges);
      setEdges((eds) => addEdge({ ...params, type: 'custom', animated: true }, eds));
    },
    [setEdges, takeSnapshot, nodes, edges]
  );

  const onNodeClick = useCallback(
    (_: React.MouseEvent, node: Node) => {
      dispatch(selectNode(node.id));
    },
    [dispatch]
  );

  const onPaneClick = useCallback(() => {
    dispatch(selectNode(null));
  }, [dispatch]);

  const onDrop = useCallback(
    (event: React.DragEvent) => {
      event.preventDefault();

      const type = event.dataTransfer.getData('application/reactflow');
      const label = event.dataTransfer.getData('application/reactflow/label'); // Get the label we stored

      if (!type) return;

      const position = reactFlowInstance.screenToFlowPosition({
        x: event.clientX,
        y: event.clientY,
      });

      const newNode: Node = {
        id: `${type}-${Date.now()}`,
        type,
        position,
        data: { label: label || `New ${type}` }, // Use correct label
      };

      takeSnapshot(nodes, edges);
      setNodes((nds) => nds.concat(newNode));
    },
    [setNodes, reactFlowInstance, takeSnapshot, nodes, edges]
  );

  const onDragOver = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
  }, []);

  return (
    <div className="h-full w-full bg-slate-950 relative">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onNodeClick={onNodeClick}
        onPaneClick={onPaneClick}
        onDrop={onDrop}
        onDragOver={onDragOver}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        fitView
        className="bg-slate-950"
        defaultEdgeOptions={{ type: 'custom', animated: true }}
        nodesDraggable={!isLocked}
        nodesConnectable={!isLocked}
        elementsSelectable={!isLocked}
      >
        <UndoRedoProvider value={snapshotFn}>
        <Background color="#1e293b" gap={16} />
        {nodes.length === 0 && <EmptyState />}
        {showControls && <Controls position="bottom-left" />}
        {showMiniMap && (
            <MiniMap
                nodeColor={(n) => {
                    if (n.type === 'trigger') return '#3b82f6';
                    if (n.type === 'action') return '#10b981';
                    if (n.type === 'condition') return '#f59e0b';
                    if (n.type === 'delay') return '#8b5cf6';
                    if (n.type === 'transform') return '#06b6d4';
                    if (n.type === 'switch') return '#6366f1';
                    if (n.type === 'iterator') return '#ec4899';
                    if (n.type === 'error_handler') return '#ef4444';
                    if (n.type === 'sub_workflow') return '#a855f7';
                    if (n.type === 'merge') return '#8b5cf6';
                    if (n.type === 'parallel') return '#06b6d4';
                    if (n.type === 'webhook_response') return '#14b8a6';
                    if (n.type === 'filter') return '#f97316';
                    if (n.type === 'aggregator') return '#a78bfa';
                    if (n.type === 'set_variable') return '#eab308';
                    if (n.type === 'wait_event') return '#64748b';
                    if (n.type === 'code') return '#22c55e';
                    if (n.type === 'notification') return '#3b82f6';
                    if (n.type === 'schedule_timer') return '#f59e0b';
                    if (n.type === 'approval') return '#10b981';
                    if (n.type === 'while_loop') return '#f43f5e';
                    if (n.type === 'cache') return '#0ea5e9';
                    if (n.type === 'rate_limiter') return '#e11d48';
                    return '#64748b';
                }}
            />
        )}
        </UndoRedoProvider>
      </ReactFlow>
      <AICopilotBar />
    </div>
  );
}
