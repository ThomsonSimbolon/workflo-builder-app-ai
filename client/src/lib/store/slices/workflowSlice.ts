import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { Workflow, WorkflowVersion } from '@/types/workflow';

interface WorkflowState {
  currentWorkflow: Workflow | null;
  activeVersion: WorkflowVersion | null;
  currentVersion: WorkflowVersion | null;
  isLoading: boolean;
  error: string | null;
  isDraft: boolean; // True if editing a draft version
}

const initialState: WorkflowState = {
  currentWorkflow: null,
  activeVersion: null,
  currentVersion: null,
  isLoading: false,
  error: null,
  isDraft: false,
};

const workflowSlice = createSlice({
  name: 'workflow',
  initialState,
  reducers: {
    setWorkflow(state, action: PayloadAction<Workflow>) {
      state.currentWorkflow = action.payload;
    },
    setActiveVersion(state, action: PayloadAction<WorkflowVersion>) {
      state.activeVersion = action.payload;
    },
    setCurrentVersion(state, action: PayloadAction<WorkflowVersion>) {
      state.currentVersion = action.payload;
      state.isDraft = action.payload.status === 'DRAFT';
    },
    setLoading(state, action: PayloadAction<boolean>) {
      state.isLoading = action.payload;
    },
    setError(state, action: PayloadAction<string | null>) {
      state.error = action.payload;
    },
  },
});

export const { setWorkflow, setActiveVersion, setCurrentVersion, setLoading, setError } = workflowSlice.actions;
export default workflowSlice.reducer;
