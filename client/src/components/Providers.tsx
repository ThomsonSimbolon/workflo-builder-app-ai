'use client';

import { useState } from 'react';
import { Provider } from 'react-redux';
import { makeStore } from '@/lib/store/store';
import { ReactFlowProvider } from 'reactflow';
import ToastContainer from '@/components/ui/ToastContainer';

export default function Providers({
  children,
}: {
  children: React.ReactNode;
}) {
  const [store] = useState(() => makeStore());

  return (
    // ReactFlowProvider is required for useReactFlow hook which is used in the Canvas
    <ReactFlowProvider>
      <Provider store={store}>
        {children}
        <ToastContainer />
      </Provider>
    </ReactFlowProvider>
  );
}
