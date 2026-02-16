'use client';

import React, { useEffect } from 'react';
import { X, CheckCircle, AlertTriangle, Info, AlertOctagon } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ToastProps {
  id: string;
  type?: 'success' | 'error' | 'info' | 'warning';
  title?: string;
  message: string;
  duration?: number;
  onClose: (id: string) => void;
}

const icons = {
  success: CheckCircle,
  error: AlertOctagon,
  warning: AlertTriangle,
  info: Info,
};

const colors = {
  success: 'border-green-500/50 bg-green-500/10 text-green-400',
  error: 'border-red-500/50 bg-red-500/10 text-red-400',
  warning: 'border-yellow-500/50 bg-yellow-500/10 text-yellow-400',
  info: 'border-blue-500/50 bg-blue-500/10 text-blue-400',
};

export default function Toast({ id, type = 'info', title, message, duration = 3000, onClose }: ToastProps) {
  const Icon = icons[type];

  useEffect(() => {
    if (duration > 0) {
      const timer = setTimeout(() => {
        onClose(id);
      }, duration);
      return () => clearTimeout(timer);
    }
  }, [duration, id, onClose]);

  return (
    <div className={cn(
      "flex w-full items-start gap-3 rounded-lg border p-4 shadow-lg backdrop-blur-xl transition-all animate-in slide-in-from-right-full duration-300 pointer-events-auto",
      "bg-slate-900/90 border-slate-800", // Default bg for better contrast on dark mode
      colors[type]
    )}>
      <Icon className="h-5 w-5 shrink-0 mt-0.5" />
      <div className="flex-1">
        {title && <h4 className="mb-1 font-medium leading-none tracking-tight text-slate-200">{title}</h4>}
        <div className="text-sm text-slate-400 leading-relaxed">{message}</div>
      </div>
      <button
        onClick={() => onClose(id)}
        className="text-inherit opacity-70 hover:opacity-100 transition-opacity p-0.5 rounded-md hover:bg-white/5"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}
