'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useSelector } from 'react-redux';
import { RootState } from '@/lib/store/store';
import { isAdmin } from '@/lib/rbac/permissions';
import { AdminSidebar } from '@/components/admin/AdminSidebar';


import { AdminHeader } from '@/components/admin/AdminHeader';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user, isAuthenticated } = useSelector((state: RootState) => state.auth);
  const router = useRouter();
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isAuthorized, setIsAuthorized] = useState(false);

  useEffect(() => {
    // Client-side auth guard: redirect non-ADMIN users
    if (!isAuthenticated || !user) {
      router.replace('/auth/login');
      return;
    }
    if (user.role !== 'ADMIN') {
      router.replace('/dashboard');
      return;
    }
    setIsAuthorized(true);
  }, [isAuthenticated, user, router]);

  useEffect(() => {
    // Close sidebar on mobile by default
    if (window.innerWidth < 768) {
      setIsSidebarOpen(false);
    }
  }, []);

  if (!isAuthorized) {
    return (
      <div className="flex h-screen items-center justify-center bg-slate-950 text-slate-400">
        Loading...
      </div>
    );
  }

  return (
    <div className="flex h-screen overflow-hidden bg-slate-950 text-slate-50 relative">
       {/* Mobile Backdrop */}
       {isSidebarOpen && (
         <div 
           className="fixed inset-0 bg-black/50 z-40 md:hidden backdrop-blur-sm"
           onClick={() => setIsSidebarOpen(false)}
         />
       )}

       {/* Sidebar Wrapper */}
       <div className={`fixed inset-y-0 left-0 z-50 w-64 border-r border-white/5 bg-slate-950 transition-all duration-300 md:static md:h-full md:border-r-0 overflow-hidden ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full md:w-0 md:translate-x-0'}`}>
          <AdminSidebar />
       </div>
       
       {/* Main Content Area */}
       <div className="flex-1 flex flex-col h-full overflow-hidden relative w-full">
         <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-blue-900/10 via-slate-950 to-slate-950 pointer-events-none fixed" />
         
         <AdminHeader onMenuClick={() => setIsSidebarOpen(!isSidebarOpen)} />
         
         <main className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8 relative z-10">
           {children}
         </main>
       </div>
    </div>
  );
}
