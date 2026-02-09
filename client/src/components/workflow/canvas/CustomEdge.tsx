import React from 'react';
import { BaseEdge, EdgeLabelRenderer, EdgeProps, getBezierPath, useReactFlow } from 'reactflow';
import { Plus } from 'lucide-react';

export default function CustomEdge({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  style = {},
  markerEnd,
  data,
}: EdgeProps) {
  const { setEdges, setNodes, getNode } = useReactFlow();
  const [edgePath, labelX, labelY] = getBezierPath({
    sourceX,
    sourceY,
    sourcePosition,
    targetX,
    targetY,
    targetPosition,
  });

  const isRunning = data?.isRunning;

  const onEdgeClick = (evt: React.MouseEvent) => {
    evt.stopPropagation();
    // Logic to open a modal or add a node between
    alert(`Quick Add triggered for edge: ${id}`);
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
      
      {/* Edge Label with (+) Button */}
      {!isRunning && (
        <EdgeLabelRenderer>
          <div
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
              onClick={onEdgeClick}
              title="Insert Node"
            >
              <Plus className="h-3 w-3" />
            </button>
          </div>
        </EdgeLabelRenderer>
      )}
    </>
  );
}
