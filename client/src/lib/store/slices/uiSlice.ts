import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface UIState {
  sidebarOpen: boolean;
  inspectorOpen: boolean;
  theme: 'dark' | 'light';
  toasts: Toast[];
}

export interface Toast {
  id: string;
  type: 'success' | 'error' | 'info' | 'warning';
  title?: string;
  message: string;
  duration?: number;
}

const initialState: UIState = {
  sidebarOpen: true,
  inspectorOpen: true,
  theme: 'dark',
  toasts: [],
};

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    toggleSidebar(state) {
      state.sidebarOpen = !state.sidebarOpen;
    },
    toggleInspector(state) {
      state.inspectorOpen = !state.inspectorOpen;
    },
    setTheme(state, action: PayloadAction<'dark' | 'light'>) {
      state.theme = action.payload;
    },
    addToast(state, action: PayloadAction<Omit<Toast, 'id'> & { id?: string }>) {
      const id = action.payload.id || Date.now().toString();
      state.toasts.push({ ...action.payload, id });
    },
    removeToast(state, action: PayloadAction<string>) {
      state.toasts = state.toasts.filter((t) => t.id !== action.payload);
    },
  },
});

export const { toggleSidebar, toggleInspector, setTheme, addToast, removeToast } = uiSlice.actions;
export default uiSlice.reducer;
