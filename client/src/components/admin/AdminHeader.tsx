'use client';

import Link from 'next/link';
import { useState, useRef, useEffect, useCallback } from 'react';
import { Search, Bell, Menu, X, User, Settings, LogOut } from 'lucide-react';
import { useAppSelector } from '@/lib/store/hooks';
import { useDispatch } from 'react-redux';
import { AppDispatch } from '@/lib/store/store';
import { logout } from '@/lib/store/slices/authSlice';
import { useRouter } from 'next/navigation';
import { NotificationPopover, Notification } from './NotificationPopover';

// Initial mock notifications – will be replaced with API data in future phase
const INITIAL_NOTIFICATIONS: Notification[] = [
  { id: 1, title: 'System Update Completed', message: 'The scheduled maintenance for worker nodes has been completed successfully.', type: 'success', time: '10 mins ago', read: false },
  { id: 2, title: 'High CPU Usage Detected', message: 'Worker-02 is experiencing high CPU load (>85%) for the last 5 minutes.', type: 'warning', time: '25 mins ago', read: false },
  { id: 3, title: 'Database Backup Failed', message: 'Automatic backup for primary-db failed. Retry scheduled in 1 hour.', type: 'error', time: '1 hour ago', read: false },
  { id: 4, title: 'New Admin User', message: 'User "alex@company.com" has been granted ADMIN privileges.', type: 'info', time: '2 hours ago', read: true },
  { id: 5, title: 'API Rate Limit Reached', message: 'External API endpoint /v1/sync is hitting rate limits.', type: 'warning', time: '4 hours ago', read: true },
];

interface AdminHeaderProps {
  onMenuClick?: () => void;
}

export function AdminHeader({ onMenuClick }: AdminHeaderProps) {
  const { user } = useAppSelector((state) => state.auth);
  const dispatch = useDispatch<AppDispatch>();
  const router = useRouter();

  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  // Notification state
  const [notifications, setNotifications] = useState<Notification[]>(INITIAL_NOTIFICATIONS);
  const unreadCount = notifications.filter(n => !n.read).length;

  // Profile dropdown ref for click-outside
  const profileRef = useRef<HTMLDivElement>(null);

  // Close profile dropdown on click-outside
  useEffect(() => {
    if (!isProfileOpen) return;
    function handleClickOutside(e: MouseEvent) {
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setIsProfileOpen(false);
      }
    }
    const timer = setTimeout(() => {
      document.addEventListener('mousedown', handleClickOutside);
    }, 0);
    return () => {
      clearTimeout(timer);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isProfileOpen]);

  // Close profile dropdown on ESC
  useEffect(() => {
    if (!isProfileOpen) return;
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') setIsProfileOpen(false);
    }
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isProfileOpen]);

  // Close notification popover if profile opens, and vice versa
  const toggleNotifications = useCallback(() => {
    setIsNotifOpen(prev => !prev);
    setIsProfileOpen(false);
  }, []);

  const toggleProfile = useCallback(() => {
    setIsProfileOpen(prev => !prev);
    setIsNotifOpen(false);
  }, []);

  const handleMarkAllRead = useCallback(() => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  }, []);

  const handleDismiss = useCallback((id: number) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  }, []);

  const handleLogout = () => {
    setIsProfileOpen(false);
    dispatch(logout());
    router.push('/auth/login');
  };

  return (
    <header className="h-16 border-b border-white/10 bg-slate-950/50 backdrop-blur-md flex items-center justify-between px-6 sticky top-0 z-40">
      <div className="flex items-center gap-4 flex-1">
        <button 
          onClick={onMenuClick}
          className="md:hidden p-2 hover:bg-white/5 rounded-lg text-slate-400"
        >
          <Menu className="w-5 h-5" />
        </button>

        <button 
          onClick={() => setIsSearchOpen(!isSearchOpen)}
          className="md:hidden p-2 hover:bg-white/5 rounded-lg text-slate-400"
        >
          <Search className="w-5 h-5" />
        </button>
        
        {/* Mobile Search Modal */}
        {isSearchOpen && (
          <div className="absolute top-16 left-0 w-full bg-slate-900/95 backdrop-blur-xl border-b border-white/10 p-4 shadow-2xl md:hidden z-50">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-blue-400" />
              <input 
                type="text"
                autoFocus
                placeholder="Search resources..." 
                className="w-full bg-slate-950 border border-white/10 rounded-lg pl-10 pr-10 py-3 text-base text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-blue-500/50 focus:ring-1 focus:ring-blue-500/50 shadow-inner"
              />
              <button 
                onClick={() => setIsSearchOpen(false)}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 hover:bg-white/10 rounded-full text-slate-400"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
        
        {/* Desktop Search */}
        <div className="relative w-full max-w-md hidden md:block">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
          <input 
            type="text"
            placeholder="Search (Ctrl + K)" 
            className="w-full bg-slate-900/50 border border-white/10 rounded-lg pl-10 pr-4 py-2 text-sm text-slate-200 placeholder:text-slate-600 focus:outline-none focus:border-blue-500/50 focus:ring-1 focus:ring-blue-500/50 transition-all"
          />
        </div>
      </div>

      <div className="flex items-center gap-4">
        {/* Notification Bell — Popover trigger */}
        <div className="relative">
          <button
            onClick={toggleNotifications}
            className={`relative p-2 rounded-lg text-slate-400 transition-colors ${
              isNotifOpen ? 'bg-white/10 text-slate-200' : 'hover:bg-white/5'
            }`}
            aria-label="Notifications"
            aria-expanded={isNotifOpen}
          >
            <Bell className="w-5 h-5" />
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 min-w-[16px] h-4 flex items-center justify-center text-[10px] font-bold bg-red-500 text-white rounded-full px-1 border-2 border-slate-950">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </button>

          {/* Notification Popover */}
          {isNotifOpen && (
            <NotificationPopover
              notifications={notifications}
              onClose={() => setIsNotifOpen(false)}
              onMarkAllRead={handleMarkAllRead}
              onDismiss={handleDismiss}
            />
          )}
        </div>
        
        <div className="h-8 w-px bg-white/10 mx-2" />
        
        {/* Admin Profile Dropdown */}
        <div className="relative" ref={profileRef}>
          <button
            onClick={toggleProfile}
            className={`flex items-center gap-3 rounded-lg px-2 py-1.5 transition-colors ${
              isProfileOpen ? 'bg-white/10' : 'hover:bg-white/5'
            }`}
            aria-label="Profile menu"
            aria-expanded={isProfileOpen}
          >
            <div className="text-right hidden sm:block">
              <div className="text-sm font-medium text-slate-200">{user?.name || 'Admin User'}</div>
              <div className="text-xs text-slate-500">{user?.role || 'ADMIN'}</div>
            </div>
            <div className="w-9 h-9 rounded-full bg-blue-600/20 border border-blue-500/30 flex items-center justify-center text-blue-400 font-medium text-sm">
              {user?.name?.[0]?.toUpperCase() || 'A'}
            </div>
          </button>

          {/* Profile Dropdown */}
          {isProfileOpen && (
            <div className="absolute top-full right-0 mt-2 w-56 bg-slate-900 border border-white/10 rounded-xl shadow-2xl shadow-black/50 z-[60] overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200">
              {/* User info */}
              <div className="px-4 py-3 border-b border-white/10">
                <div className="text-sm font-medium text-slate-200">{user?.name || 'Admin User'}</div>
                <div className="text-xs text-slate-500">{user?.email || 'admin@workflow-builder.inc'}</div>
                <div className="mt-1.5">
                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-purple-500/20 text-purple-400 border border-purple-500/30 uppercase">
                    {user?.role || 'ADMIN'}
                  </span>
                </div>
              </div>

              {/* Menu items */}
              <div className="py-1.5">
                <Link
                  href="/admin/settings"
                  onClick={() => setIsProfileOpen(false)}
                  className="flex items-center gap-3 px-4 py-2.5 text-sm text-slate-300 hover:bg-white/5 hover:text-slate-100 transition-colors"
                >
                  <User className="w-4 h-4 text-slate-500" />
                  Profile
                </Link>
                <Link
                  href="/admin/settings"
                  onClick={() => setIsProfileOpen(false)}
                  className="flex items-center gap-3 px-4 py-2.5 text-sm text-slate-300 hover:bg-white/5 hover:text-slate-100 transition-colors"
                >
                  <Settings className="w-4 h-4 text-slate-500" />
                  Settings
                </Link>
              </div>

              {/* Logout */}
              <div className="border-t border-white/10 py-1.5">
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-3 px-4 py-2.5 w-full text-sm text-slate-300 hover:bg-red-500/10 hover:text-red-400 transition-colors"
                >
                  <LogOut className="w-4 h-4 text-slate-500" />
                  Sign Out
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
