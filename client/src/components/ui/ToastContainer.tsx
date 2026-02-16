'use client';

import React from 'react';
import { useAppSelector, useAppDispatch } from '@/lib/store/hooks';
import { removeToast } from '@/lib/store/slices/uiSlice';
import Toast from './Toast';

export default function ToastContainer() {
  const { toasts } = useAppSelector((state) => state.ui);
  const dispatch = useAppDispatch();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-4 right-4 z-[100] flex w-full max-w-sm flex-col gap-2 pointer-events-none">
      {toasts.map((toast) => (
        <Toast
          key={toast.id}
          {...toast}
          onClose={(id) => dispatch(removeToast(id))}
        />
      ))}
    </div>
  );
}
