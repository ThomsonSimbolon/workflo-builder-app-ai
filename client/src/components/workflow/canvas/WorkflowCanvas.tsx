import React, { useCallback, useMemo } from 'react';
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
import { updateNodeStatus, addLog, finishExecution, NodeExecutionStatus } from '@/lib/store/slices/executionSlice';
import { useAppDispatch, useAppSelector } from '@/lib/store/hooks';
import { selectNode } from '@/lib/store/slices/nodeSlice';
import TriggerNode from '../nodes/TriggerNode';
import ActionNode from '../nodes/ActionNode';
import CustomEdge from './CustomEdge';
import { MousePointer2 } from 'lucide-react';

const nodeTypes = {
  trigger: TriggerNode,
  action: ActionNode,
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

export default function WorkflowCanvas({ workflowId, showMiniMap, isLocked, showControls }: { workflowId?: string; showMiniMap: boolean; isLocked: boolean; showControls: boolean }) {
  const dispatch = useAppDispatch();
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  const { executionId, nodeStatuses } = useAppSelector((state) => state.execution);
  const reactFlowInstance = useReactFlow(); // Now valid since we are wrapped in ReactFlowProvider in page.tsx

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
    (params: Connection) => setEdges((eds) => addEdge({ ...params, type: 'custom', animated: true }, eds)),
    [setEdges]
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

      setNodes((nds) => nds.concat(newNode));
    },
    [setNodes, reactFlowInstance]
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
        <Background color="#1e293b" gap={16} />
        {nodes.length === 0 && <EmptyState />}
        {showControls && <Controls position="bottom-left" />}
        {showMiniMap && (
            <MiniMap 
                nodeColor={(n) => {
                    if (n.type === 'trigger') return '#3b82f6';
                    if (n.type === 'action') return '#10b981';
                    return '#64748b';
                }}
            />
        )}
      </ReactFlow>
    </div>
  );
}
