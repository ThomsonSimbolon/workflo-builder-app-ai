import { createSlice, PayloadAction, createAsyncThunk } from '@reduxjs/toolkit';

export type NodeExecutionStatus = 'IDLE' | 'PENDING' | 'RUNNING' | 'COMPLETED' | 'FAILED' | 'SKIPPED' | 'INVALID';

interface ExecutionState {
  executionId: string | null;
  status: 'IDLE' | 'RUNNING' | 'COMPLETED' | 'FAILED';
  nodeStatuses: Record<string, NodeExecutionStatus>;
  logs: { message: string; timestamp: Date }[];
  history: { id: string; status: string; createdAt: string; triggerType: string; startedAt?: string; completedAt?: string }[];
}

const initialState: ExecutionState = {
  executionId: null,
  status: 'IDLE',
  nodeStatuses: {},
  logs: [],
  history: [],
};

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5065';

// Async Thunk to fetch history
export const fetchExecutions = createAsyncThunk(
  'execution/fetchHistory',
  async (workflowId: string, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/api/executions/${workflowId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!response.ok) throw new Error('Failed to fetch history');
      return await response.json();
    } catch (err: any) {
      return rejectWithValue(err.message);
    }
  }
);

const executionSlice = createSlice({
  name: 'execution',
  initialState,
  reducers: {
    startExecution(state, action: PayloadAction<string>) {
      state.executionId = action.payload;
      state.status = 'RUNNING';
      state.nodeStatuses = {};
      state.logs = [];
    },
    updateNodeStatus(
      state,
      action: PayloadAction<{ nodeId: string; status: NodeExecutionStatus }>
    ) {
      state.nodeStatuses[action.payload.nodeId] = action.payload.status;
    },
    addLog(state, action: PayloadAction<{ message: string; timestamp?: string }>) {
      state.logs.push({
        message: action.payload.message,
        timestamp: action.payload.timestamp ? new Date(action.payload.timestamp) : new Date(),
      });
    },
    finishExecution(state, action: PayloadAction<'COMPLETED' | 'FAILED'>) {
      state.status = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder.addCase(fetchExecutions.fulfilled, (state, action) => {
      state.history = action.payload;
    });
  },
});

export const { startExecution, updateNodeStatus, addLog, finishExecution } = executionSlice.actions;
export default executionSlice.reducer;
