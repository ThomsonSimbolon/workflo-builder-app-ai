'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useSelector } from 'react-redux';
import { RootState } from '@/lib/store/store';
import { isAdmin } from '@/lib/rbac/permissions';
import { AdminSidebar } from '@/components/admin/AdminSidebar';
import { Loader2 } from 'lucide-react';

import { AdminHeader } from '@/components/admin/AdminHeader';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user } = useSelector((state: RootState) => state.auth);
  const router = useRouter();
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  // Client-side auth check removed to prevent conflicts with Middleware/Server-side guards
  // user data is still retrieved for UI components
  
  return (
    <div className="flex min-h-screen bg-slate-950 text-slate-50">
       {/* Sidebar Wrapper - Fixed width to reserve space for the fixed sidebar */}
       <div className={`hidden md:block w-64 flex-shrink-0 transition-all duration-300 ${isSidebarOpen ? 'w-64' : 'w-0 overflow-hidden'}`}>
          <AdminSidebar />
       </div>
       
       {/* Main Content Area */}
       <div className="flex-1 flex flex-col min-h-screen relative">
         <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-blue-900/10 via-slate-950 to-slate-950 pointer-events-none fixed" />
         
         <AdminHeader onMenuClick={() => setIsSidebarOpen(!isSidebarOpen)} />
         
         <main className="flex-1 p-4 md:p-6 lg:p-8 relative z-10">
           {children}
         </main>
       </div>
    </div>
  );
}
