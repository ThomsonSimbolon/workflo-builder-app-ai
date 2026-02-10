'use client';

import { Card } from '@/components/ui/Card';
import { Save, Lock, Bell, Server, Shield } from 'lucide-react';
import { useState } from 'react';

export default function SettingsPage() {
  const [maintenanceMode, setMaintenanceMode] = useState(false);
  const [debugLogging, setDebugLogging] = useState(true);

  return (
    <div className="space-y-6 max-w-[1600px] mx-auto">
       <div className="flex items-center justify-between">
         <div>
            <h1 className="text-2xl font-bold text-white">System Settings</h1>
            <p className="text-slate-400 text-sm">Configure platform-wide settings.</p>
         </div>
         <button disabled className="flex items-center gap-2 px-6 py-2 bg-slate-800 text-slate-500 cursor-not-allowed rounded-lg font-medium">
             <Save className="w-4 h-4" />
             Coming Soon
         </button>
       </div>

       <Card className="bg-slate-900/50 border-white/5 backdrop-blur-sm p-6">
           <h3 className="flex items-center gap-2 font-bold text-slate-200 mb-6 pb-4 border-b border-white/5">
                <Server className="w-5 h-5 text-blue-400" />
                General Configuration
           </h3>
           
           <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-slate-300">System Name</label>
                        <input 
                            type="text" 
                            disabled 
                            value="Workflow Builder Enterprise"
                            className="w-full bg-slate-950 border border-white/10 rounded-lg px-4 py-2 text-slate-400 disabled:opacity-75 cursor-not-allowed"
                        />
                    </div>
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-slate-300">Support Email</label>
                        <input 
                            type="text" 
                            disabled 
                            value="support@workflow-builder.inc"
                            className="w-full bg-slate-950 border border-white/10 rounded-lg px-4 py-2 text-slate-400 disabled:opacity-75 cursor-not-allowed"
                        />
                    </div>
                </div>

                <div className="flex items-center justify-between p-4 bg-slate-950/30 rounded-lg border border-white/5">
                    <div>
                        <div className="font-medium text-slate-200">Maintenance Mode</div>
                        <div className="text-sm text-slate-500">Prevent non-admin users from accessing the platform.</div>
                    </div>
                    <button 
                        onClick={() => setMaintenanceMode(!maintenanceMode)}
                        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${maintenanceMode ? 'bg-blue-600' : 'bg-slate-700'}`}
                    >
                        <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${maintenanceMode ? 'translate-x-6' : 'translate-x-1'}`} />
                    </button>
                </div>

                <div className="flex items-center justify-between p-4 bg-slate-950/30 rounded-lg border border-white/5">
                    <div>
                        <div className="font-medium text-slate-200">Debug Logging</div>
                        <div className="text-sm text-slate-500">Enable verbose logging for system diagnostics.</div>
                    </div>
                    <button 
                        onClick={() => setDebugLogging(!debugLogging)}
                        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${debugLogging ? 'bg-blue-600' : 'bg-slate-700'}`}
                    >
                        <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${debugLogging ? 'translate-x-6' : 'translate-x-1'}`} />
                    </button>
                </div>
           </div>
       </Card>

       <Card className="bg-slate-900/50 border-white/5 backdrop-blur-sm p-6">
           <h3 className="flex items-center gap-2 font-bold text-slate-200 mb-6 pb-4 border-b border-white/5">
                <Shield className="w-5 h-5 text-purple-400" />
                Security Policy
           </h3>
           
           <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                     <div className="p-4 rounded-lg bg-slate-950/30 border border-white/5">
                         <div className="text-sm text-slate-400">Session Timeout</div>
                         <div className="text-lg font-bold text-slate-200 mt-1">30 mins</div>
                     </div>
                     <div className="p-4 rounded-lg bg-slate-950/30 border border-white/5">
                         <div className="text-sm text-slate-400">MFA Enforcement</div>
                         <div className="text-lg font-bold text-green-400 mt-1">Enabled</div>
                     </div>
                     <div className="p-4 rounded-lg bg-slate-950/30 border border-white/5">
                         <div className="text-sm text-slate-400">Password Policy</div>
                         <div className="text-lg font-bold text-slate-200 mt-1">Strong</div>
                     </div>
                </div>
           </div>
       </Card>
    </div>
  );
}
