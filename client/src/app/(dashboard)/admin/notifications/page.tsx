'use client';

import React, { useEffect, useState } from 'react';
import { AdminService } from '@/services/admin';
import {
  Bell,
  CheckCircle2,
  AlertTriangle,
  AlertCircle,
  Info,
  X,
  Loader2,
  CheckCheck,
} from 'lucide-react';
import { useDispatch } from 'react-redux';
import { AppDispatch } from '@/lib/store/store';
import { addToast } from '@/lib/store/slices/uiSlice';

interface NotificationItem {
  id: string;
  title: string;
  message: string;
  type: 'success' | 'warning' | 'error' | 'info';
  read: boolean;
  createdAt: string;
}

const typeConfig = {
  success: { icon: CheckCircle2, color: 'text-green-400', bg: 'bg-green-500/10 border-green-500/20' },
  warning: { icon: AlertTriangle, color: 'text-yellow-400', bg: 'bg-yellow-500/10 border-yellow-500/20' },
  error: { icon: AlertCircle, color: 'text-red-400', bg: 'bg-red-500/10 border-red-500/20' },
  info: { icon: Info, color: 'text-blue-400', bg: 'bg-blue-500/10 border-blue-500/20' },
};

export default function NotificationsPage() {
  const dispatch = useDispatch<AppDispatch>();
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    fetchNotifications();
  }, [page]);

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      const data = await AdminService.getNotifications(page, 20);
      setNotifications(data.notifications);
      setTotalPages(data.totalPages);
      setUnreadCount(data.unreadCount);
    } catch (err: any) {
      dispatch(addToast({ type: 'error', title: 'Error', message: err.message || 'Failed to load notifications' }));
    } finally {
      setLoading(false);
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await AdminService.markAllNotificationsRead();
      setNotifications(prev => prev.map(n => ({ ...n, read: true })));
      setUnreadCount(0);
    } catch (err: any) {
      dispatch(addToast({ type: 'error', title: 'Error', message: err.message || 'Failed to mark all as read' }));
    }
  };

  const handleDismiss = async (id: string) => {
    try {
      await AdminService.deleteNotification(id);
      setNotifications(prev => prev.filter(n => n.id !== id));
    } catch (err: any) {
      dispatch(addToast({ type: 'error', title: 'Error', message: err.message || 'Failed to dismiss' }));
    }
  };

  const handleMarkRead = async (id: string) => {
    try {
      await AdminService.markNotificationRead(id);
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
      setUnreadCount(prev => Math.max(0, prev - 1));
    } catch (err: any) {
      dispatch(addToast({ type: 'error', title: 'Error', message: err.message || 'Failed to mark as read' }));
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Loader2 className="animate-spin text-blue-400" size={32} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-3">
            <Bell size={24} className="text-blue-400" />
            Notifications
            {unreadCount > 0 && (
              <span className="text-sm bg-blue-500/20 text-blue-400 px-2.5 py-0.5 rounded-full border border-blue-500/30">
                {unreadCount} unread
              </span>
            )}
          </h1>
          <p className="text-gray-400 mt-1">System alerts and important updates</p>
        </div>
        {unreadCount > 0 && (
          <button
            onClick={handleMarkAllRead}
            className="flex items-center gap-2 px-4 py-2 bg-[#1e1e2e] border border-[#2e2e3e] hover:bg-[#2e2e3e] text-gray-300 rounded-lg transition-colors text-sm"
          >
            <CheckCheck size={16} />
            Mark all as read
          </button>
        )}
      </div>


      {/* Notifications List */}
      {notifications.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-64 text-gray-500">
          <Bell size={40} className="mb-3 opacity-40" />
          <p>No notifications yet</p>
        </div>
      ) : (
        <div className="space-y-3">
          {notifications.map((notification) => {
            const config = typeConfig[notification.type];
            const Icon = config.icon;

            return (
              <div
                key={notification.id}
                className={`flex items-start gap-4 p-4 rounded-xl border transition-all ${
                  notification.read
                    ? 'bg-[#1e1e2e] border-[#2e2e3e] opacity-60'
                    : `${config.bg}`
                }`}
              >
                <div className={`p-2 rounded-lg ${notification.read ? 'bg-[#16161e]' : ''}`}>
                  <Icon size={18} className={config.color} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className={`font-medium ${notification.read ? 'text-gray-400' : 'text-white'}`}>
                      {notification.title}
                    </p>
                    {!notification.read && (
                      <span className="w-2 h-2 bg-blue-400 rounded-full flex-shrink-0" />
                    )}
                  </div>
                  <p className={`text-sm mt-1 ${notification.read ? 'text-gray-500' : 'text-gray-300'}`}>
                    {notification.message}
                  </p>
                  <p className="text-xs text-gray-500 mt-2">
                    {new Date(notification.createdAt).toLocaleString('id-ID')}
                  </p>
                </div>
                <div className="flex items-center gap-1 flex-shrink-0">
                  {!notification.read && (
                    <button
                      onClick={() => handleMarkRead(notification.id)}
                      className="p-1.5 hover:bg-white/10 rounded-lg transition-colors"
                      title="Mark as read"
                    >
                      <CheckCircle2 size={16} className="text-gray-400 hover:text-blue-400" />
                    </button>
                  )}
                  <button
                    onClick={() => handleDismiss(notification.id)}
                    className="p-1.5 hover:bg-white/10 rounded-lg transition-colors"
                    title="Dismiss"
                  >
                    <X size={16} className="text-gray-400 hover:text-red-400" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          <button
            onClick={() => setPage(p => Math.max(1, p - 1))}
            disabled={page === 1}
            className="px-3 py-1.5 rounded-lg bg-[#1e1e2e] border border-[#2e2e3e] text-gray-300 text-sm disabled:opacity-40 hover:bg-[#2e2e3e] transition-colors"
          >
            Previous
          </button>
          <span className="text-gray-400 text-sm">
            Page {page} of {totalPages}
          </span>
          <button
            onClick={() => setPage(p => Math.min(totalPages, p + 1))}
            disabled={page === totalPages}
            className="px-3 py-1.5 rounded-lg bg-[#1e1e2e] border border-[#2e2e3e] text-gray-300 text-sm disabled:opacity-40 hover:bg-[#2e2e3e] transition-colors"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}
