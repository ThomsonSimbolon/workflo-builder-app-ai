'use client';

import { useEffect, useRef } from 'react';
import { Check, Info, AlertTriangle, AlertCircle, X, Bell } from 'lucide-react';
import Link from 'next/link';

export interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'success' | 'warning' | 'error' | 'info';
  createdAt: string;
  read: boolean;
}

interface NotificationPopoverProps {
  notifications: Notification[];
  onClose: () => void;
  onMarkAllRead: () => void;
  onDismiss: (id: string) => void;
}

const TYPE_STYLES = {
  success: 'bg-green-500/10 text-green-400',
  warning: 'bg-yellow-500/10 text-yellow-400',
  error: 'bg-red-500/10 text-red-400',
  info: 'bg-blue-500/10 text-blue-400',
};

const TYPE_ICONS = {
  success: Check,
  warning: AlertTriangle,
  error: AlertCircle,
  info: Info,
};

export function NotificationPopover({ notifications, onClose, onMarkAllRead, onDismiss }: NotificationPopoverProps) {
  const popoverRef = useRef<HTMLDivElement>(null);

  // Close on click outside
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
        onClose();
      }
    }
    // Delay adding listener to prevent immediate close from the same click
    const timer = setTimeout(() => {
      document.addEventListener('mousedown', handleClickOutside);
    }, 0);
    return () => {
      clearTimeout(timer);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [onClose]);

  // Close on ESC
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <div
      ref={popoverRef}
      className="absolute top-full right-0 mt-2 w-96 max-h-[480px] bg-slate-900 border border-white/10 rounded-xl shadow-2xl shadow-black/50 z-[60] flex flex-col overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200"
    >
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-white/10 bg-slate-900/80 backdrop-blur-sm">
        <div className="flex items-center gap-2">
          <h3 className="font-semibold text-sm text-slate-200">Notifications</h3>
          {unreadCount > 0 && (
            <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-blue-500/20 text-blue-400 border border-blue-500/30">
              {unreadCount} new
            </span>
          )}
        </div>
        {unreadCount > 0 && (
          <button
            onClick={onMarkAllRead}
            className="text-xs text-blue-400 hover:text-blue-300 font-medium transition-colors"
          >
            Mark all read
          </button>
        )}
      </div>

      {/* Notification List */}
      <div className="flex-1 overflow-y-auto divide-y divide-white/5">
        {notifications.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-slate-500">
            <Bell className="w-8 h-8 mb-3 opacity-40" />
            <p className="text-sm">No notifications</p>
          </div>
        ) : (
          notifications.slice(0, 5).map((n) => {
            const Icon = TYPE_ICONS[n.type];
            return (
              <div
                key={n.id}
                className={`relative group px-4 py-3 hover:bg-white/5 transition-colors ${
                  !n.read ? 'bg-slate-800/30' : ''
                }`}
              >
                <div className="flex gap-3">
                  <div className={`mt-0.5 w-7 h-7 rounded-full flex-shrink-0 flex items-center justify-center ${TYPE_STYLES[n.type]}`}>
                    <Icon className="w-3.5 h-3.5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <h4 className={`text-sm font-medium truncate ${!n.read ? 'text-slate-200' : 'text-slate-400'}`}>
                        {n.title}
                      </h4>
                      <span className="text-[10px] text-slate-500 whitespace-nowrap flex-shrink-0">{new Date(n.createdAt).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}</span>
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5 line-clamp-2 leading-relaxed">{n.message}</p>
                  </div>
                </div>

                {/* Dismiss button (on hover) */}
                <button
                  onClick={(e) => { e.stopPropagation(); onDismiss(n.id); }}
                  className="absolute top-2 right-2 p-1 rounded-full hover:bg-white/10 text-slate-600 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all"
                  title="Dismiss"
                >
                  <X className="w-3 h-3" />
                </button>

                {/* Unread indicator */}
                {!n.read && (
                  <div className="absolute left-1.5 top-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full bg-blue-500" />
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Footer */}
      <div className="border-t border-white/10 px-4 py-2.5 bg-slate-900/80 backdrop-blur-sm">
        <Link
          href="/admin/notifications"
          onClick={onClose}
          className="block text-center text-xs font-medium text-blue-400 hover:text-blue-300 transition-colors"
        >
          View all notifications →
        </Link>
      </div>
    </div>
  );
}
