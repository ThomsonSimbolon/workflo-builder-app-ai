'use client';

import { Card } from '@/components/ui/Card';
import { Bell, Check, Info, AlertTriangle, AlertCircle, X } from 'lucide-react';
import { useState } from 'react';

const INITIAL_NOTIFICATIONS = [
    { id: 1, title: 'System Update Completed', message: 'The scheduled maintenance for worker nodes has been completed successfully.', type: 'success', time: '10 mins ago', read: false },
    { id: 2, title: 'High CPU Usage Detected', message: 'Worker-02 is experiencing high CPU load (>85%) for the last 5 minutes.', type: 'warning', time: '25 mins ago', read: false },
    { id: 3, title: 'Database Backup Failed', message: 'Automatic backup for primary-db failed. Retry scheduled in 1 hour.', type: 'error', time: '1 hour ago', read: false },
    { id: 4, title: 'New Admin User', message: 'User "alex@company.com" has been granted ADMIN privileges.', type: 'info', time: '2 hours ago', read: true },
    { id: 5, title: 'API Rate Limit Reached', message: 'External API endpoint /v1/sync is hitting rate limits.', type: 'warning', time: '4 hours ago', read: true },
];

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS);

  const markAllRead = () => {
    setNotifications(notifications.map(n => ({ ...n, read: true })));
  };

  const deleteNotification = (id: number) => {
    setNotifications(notifications.filter(n => n.id !== id));
  };

  return (
    <div className="space-y-6 max-w-[1000px] mx-auto">
       <div className="flex items-center justify-between">
         <div>
            <h1 className="text-2xl font-bold text-white">Notifications</h1>
            <p className="text-slate-400 text-sm">System alerts and important updates.</p>
         </div>
         <button 
            onClick={markAllRead}
            className="flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-sm transition-colors"
         >
             <Check className="w-4 h-4" />
             Mark all as read
         </button>
       </div>

       <div className="space-y-4">
          {notifications.length === 0 ? (
              <Card className="p-12 flex flex-col items-center justify-center bg-slate-900/50 border-white/5 text-slate-500">
                  <Bell className="w-12 h-12 mb-4 opacity-50" />
                  <p>No notifications</p>
              </Card>
          ) : (
              notifications.map((n) => (
                  <div 
                    key={n.id} 
                    className={`relative group p-4 rounded-lg border transition-all ${
                        n.read 
                        ? 'bg-slate-900/30 border-white/5 opacity-75' 
                        : 'bg-slate-900/80 border-white/10 shadow-lg'
                    }`}
                  >
                     <div className="flex gap-4">
                        <div className={`mt-1 p-2 rounded-full flex-shrink-0 ${
                            n.type === 'success' ? 'bg-green-500/10 text-green-400' :
                            n.type === 'warning' ? 'bg-yellow-500/10 text-yellow-400' :
                            n.type === 'error' ? 'bg-red-500/10 text-red-400' :
                            'bg-blue-500/10 text-blue-400'
                        }`}>
                             {n.type === 'success' && <Check className="w-5 h-5" />}
                             {n.type === 'warning' && <AlertTriangle className="w-5 h-5" />}
                             {n.type === 'error' && <AlertCircle className="w-5 h-5" />}
                             {n.type === 'info' && <Info className="w-5 h-5" />}
                        </div>
                        <div className="flex-1">
                            <div className="flex items-start justify-between">
                                <h3 className={`font-semibold ${n.read ? 'text-slate-400' : 'text-slate-200'}`}>{n.title}</h3>
                                <span className="text-xs text-slate-500 whitespace-nowrap ml-4">{n.time}</span>
                            </div>
                            <p className="text-slate-400 text-sm mt-1 leading-relaxed max-w-3xl">
                                {n.message}
                            </p>
                        </div>
                     </div>
                     
                     <button 
                        onClick={() => deleteNotification(n.id)}
                        className="absolute top-2 right-2 p-1.5 hover:bg-white/10 rounded-full text-slate-500 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all"
                        title="Dismiss"
                     >
                         <X className="w-4 h-4" />
                     </button>
                  </div>
              ))
          )}
       </div>
    </div>
  );
}
