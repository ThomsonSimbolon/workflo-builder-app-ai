'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  LayoutDashboard, 
  Users, 
  Settings, 
  Shield, 
  Activity,
  Bell,
  LogOut,
  Layers,
  LucideIcon
} from 'lucide-react';
import { useDispatch } from 'react-redux';
import { AppDispatch } from '@/lib/store/store';
import { logout } from '@/lib/store/slices/authSlice';
import { resetSocket } from '@/lib/socket';
import { useRouter } from 'next/navigation';

export function AdminSidebar() {
  const pathname = usePathname();
  const dispatch = useDispatch<AppDispatch>();
  const router = useRouter();

  const handleLogout = () => {
    resetSocket();
    dispatch(logout());
    router.push('/auth/login');
  };



  return (
    <aside className="w-64 bg-slate-900 border-r border-white/10 flex flex-col h-full">
      <div className="h-16 px-6 border-b border-white/10 flex items-center gap-3">
        <div className="bg-blue-600 p-2 rounded-lg">
          <Shield className="w-5 h-5 text-white" />
        </div>
        <span className="font-bold text-lg text-slate-100">Admin Panel</span>
      </div>

      <nav className="flex-1 overflow-y-auto py-6 px-4 space-y-8">
        {[
            {
                group: 'Overview',
                items: [
                    { href: '/admin', label: 'Dashboard', icon: LayoutDashboard },
                    { href: '/admin/realtime', label: 'Real-time', icon: Activity },
                ]
            },
            {
                group: 'Management',
                items: [
                    { href: '/admin/users', label: 'Users & Roles', icon: Users },
                    { href: '/admin/workflows', label: 'Workflows', icon: Layers },
                ]
            },
            {
                group: 'System',
                items: [
                    { href: '/admin/audit-logs', label: 'Audit Logs', icon: Shield },
                    { href: '/admin/notifications', label: 'Notifications', icon: Bell },
                    { href: '/admin/settings', label: 'Settings', icon: Settings },
                ]
            }
        ].map((section: { group: string; items: { href: string; label: string; icon: LucideIcon; disabled?: boolean }[] }, idx) => (
            <div key={idx}>
                <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3 px-2">
                    {section.group}
                </div>
                <div className="space-y-1">
                    {section.items.map((link) => {
                        const isActive = pathname === link.href;
                        return (
                            <Link
                                key={link.label}
                                href={link.disabled ? '#' : link.href}
                                className={`flex items-center gap-3 px-3 py-2 rounded-lg transition-all duration-200 group relative ${
                                    isActive 
                                    ? 'bg-blue-600/10 text-blue-400' 
                                    : link.disabled 
                                        ? 'opacity-50 cursor-not-allowed text-slate-600'
                                        : 'text-slate-400 hover:text-slate-100 hover:bg-white/5'
                                }`}
                            >
                                {isActive && (
                                    <div className="absolute left-0 w-1 h-6 bg-blue-500 rounded-r-full shadow-[0_0_10px_rgba(59,130,246,0.6)]" />
                                )}
                                <link.icon className={`w-4 h-4 ${isActive ? 'text-blue-400' : 'text-slate-500 group-hover:text-slate-300'}`} />
                                <span className="font-medium text-sm">{link.label}</span>
                            </Link>
                        );
                    })}
                </div>
            </div>
        ))}
      </nav>

      <div className="p-4 border-t border-white/10">
        <button 
          onClick={handleLogout}
          className="flex items-center gap-3 px-4 py-3 w-full rounded-lg text-slate-400 hover:bg-red-500/10 hover:text-red-400 transition-colors"
        >
          <LogOut className="w-5 h-5" />
          <span className="font-medium">Sign Out</span>
        </button>
      </div>
    </aside>
  );
}
