import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice';
import workflowReducer from './slices/workflowSlice';
import uiReducer from './slices/uiSlice';
import executionReducer from './slices/executionSlice';
import nodeReducer from './slices/nodeSlice';

export const makeStore = () => {
    return configureStore({
        reducer: {
            auth: authReducer,
            workflow: workflowReducer,
            ui: uiReducer,
            execution: executionReducer,
            node: nodeReducer,
        },
    });
};

export type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<AppStore['getState']>;
export type AppDispatch = AppStore['dispatch'];
