import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface UIState {
  sidebarOpen: boolean;
  inspectorOpen: boolean;
  theme: 'dark' | 'light';
}

const initialState: UIState = {
  sidebarOpen: true,
  inspectorOpen: true,
  theme: 'dark',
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
  },
});

export const { toggleSidebar, toggleInspector, setTheme } = uiSlice.actions;
export default uiSlice.reducer;
