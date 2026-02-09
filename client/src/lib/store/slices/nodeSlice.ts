import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { Node, Edge } from 'reactflow';

interface NodeState {
  nodes: Node[];
  edges: Edge[];
  selectedNodeId: string | null;
  // If we decide to keep property panel state separate
}

const initialState: NodeState = {
  nodes: [],
  edges: [],
  selectedNodeId: null,
};

const nodeSlice = createSlice({
  name: 'node',
  initialState,
  reducers: {
    setNodes(state, action: PayloadAction<Node[]>) {
      state.nodes = action.payload;
    },
    setEdges(state, action: PayloadAction<Edge[]>) {
      state.edges = action.payload;
    },
    updateNode(state, action: PayloadAction<Node>) {
      const index = state.nodes.findIndex((n) => n.id === action.payload.id);
      if (index !== -1) {
        state.nodes[index] = action.payload;
      }
    },
    selectNode(state, action: PayloadAction<string | null>) {
      state.selectedNodeId = action.payload;
    },
  },
});

export const { setNodes, setEdges, updateNode, selectNode } = nodeSlice.actions;
export default nodeSlice.reducer;
