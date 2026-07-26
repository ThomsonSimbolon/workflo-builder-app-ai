'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useDispatch } from 'react-redux';
import { useState, useRef, useEffect } from 'react';
import { LogOut, User, Boxes, ChevronDown, Key } from 'lucide-react';
import { logout } from '@/lib/store/slices/authSlice';
import { resetSocket } from '@/lib/socket';

interface DashboardHeaderProps {
  user: {
    name?: string;
    email?: string;
    role?: string;
  } | null;
}

const ROLE_COLORS: Record<string, string> = {
  ADMIN: 'bg-purple-500/20 text-purple-400 border-purple-500/30',
  EDITOR: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
  EXECUTOR: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
  VIEWER: 'bg-slate-500/20 text-slate-400 border-slate-500/30',
};

export default function DashboardHeader({ user }: DashboardHeaderProps) {
  const router = useRouter();
  const dispatch = useDispatch();
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const profileRef = useRef<HTMLDivElement>(null);

  const role = user?.role || 'VIEWER';
  const name = user?.name || 'User';
  const email = user?.email || '';

  // Close dropdown on click outside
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

  // Close on ESC
  useEffect(() => {
    if (!isProfileOpen) return;
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') setIsProfileOpen(false);
    }
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isProfileOpen]);

  const handleLogout = () => {
    setIsProfileOpen(false);
    resetSocket();
    dispatch(logout());
    router.replace('/auth/login');
  };

  return (
    <header className="sticky top-0 z-40 h-16 border-b border-white/10 bg-slate-950/80 backdrop-blur-xl">
      <div className="mx-auto flex h-full max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <Link href="/dashboard" className="flex items-center gap-2.5 group">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-blue-500 to-blue-700 shadow-lg shadow-blue-500/20">
            <Boxes className="h-4 w-4 text-white" />
          </div>
          <span className="text-lg font-bold text-white tracking-tight hidden sm:block">
            Workflow Builder
          </span>
        </Link>

        {/* Right side - Profile */}
        <div className="relative" ref={profileRef}>
          <button
            onClick={() => setIsProfileOpen(!isProfileOpen)}
            className={`flex items-center gap-2.5 rounded-lg px-2.5 py-1.5 transition-colors ${
              isProfileOpen ? 'bg-white/10' : 'hover:bg-white/5'
            }`}
          >
            {/* Avatar */}
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-600/20 border border-blue-500/30 text-blue-400 font-semibold text-sm">
              {name[0]?.toUpperCase() || 'U'}
            </div>

            {/* Name + Role */}
            <div className="text-left hidden sm:block">
              <div className="text-sm font-medium text-slate-200 leading-tight">{name}</div>
              <span className={`inline-block text-[10px] font-bold uppercase px-1.5 py-0 rounded border ${ROLE_COLORS[role] || ROLE_COLORS.VIEWER}`}>
                {role}
              </span>
            </div>

            <ChevronDown className={`h-4 w-4 text-slate-400 transition-transform ${isProfileOpen ? 'rotate-180' : ''}`} />
          </button>

          {/* Dropdown */}
          {isProfileOpen && (
            <div className="absolute right-0 top-full mt-2 w-56 rounded-xl border border-white/10 bg-slate-900 shadow-2xl shadow-black/50 overflow-hidden z-50">
              {/* User Info */}
              <div className="px-4 py-3 border-b border-white/10">
                <div className="text-sm font-medium text-slate-200">{name}</div>
                {email && <div className="text-xs text-slate-500 truncate">{email}</div>}
                <div className="mt-1.5">
                  <span className={`text-[10px] font-bold uppercase px-1.5 py-0.5 rounded border ${ROLE_COLORS[role] || ROLE_COLORS.VIEWER}`}>
                    {role}
                  </span>
                </div>
              </div>

              {/* Menu */}
              <div className="py-1.5">
                <Link
                  href="/dashboard"
                  onClick={() => setIsProfileOpen(false)}
                  className="flex items-center gap-3 px-4 py-2.5 text-sm text-slate-300 hover:bg-white/5 hover:text-slate-100 transition-colors"
                >
                  <Boxes className="w-4 h-4 text-slate-500" />
                  Workflows
                </Link>
                <Link
                  href="/dashboard/credentials"
                  onClick={() => setIsProfileOpen(false)}
                  className="flex items-center gap-3 px-4 py-2.5 text-sm text-slate-300 hover:bg-white/5 hover:text-slate-100 transition-colors"
                >
                  <Key className="w-4 h-4 text-blue-400" />
                  Secret Vault
                </Link>
                <Link
                  href="/dashboard"
                  onClick={() => setIsProfileOpen(false)}
                  className="flex items-center gap-3 px-4 py-2.5 text-sm text-slate-300 hover:bg-white/5 hover:text-slate-100 transition-colors"
                >
                  <User className="w-4 h-4 text-slate-500" />
                  Profile
                </Link>
              </div>

              {/* Logout */}
              <div className="border-t border-white/10 py-1.5">
                <button
                  onClick={handleLogout}
                  className="flex w-full items-center gap-3 px-4 py-2.5 text-sm text-slate-300 hover:bg-red-500/10 hover:text-red-400 transition-colors"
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
