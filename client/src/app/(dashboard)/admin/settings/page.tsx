'use client';

import React, { useEffect, useState } from 'react';
import { AdminService } from '@/services/admin';
import {
  Settings,
  Shield,
  Bug,
  Clock,
  Key,
  Lock,
  Save,
  Loader2,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { useDispatch } from 'react-redux';
import { AppDispatch } from '@/lib/store/store';
import { addToast } from '@/lib/store/slices/uiSlice';

export default function SettingsPage() {
  const dispatch = useDispatch<AppDispatch>();
  const [settings, setSettings] = useState<Record<string, any>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      setLoading(true);
      const data = await AdminService.getSettings();
      setSettings(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleToggle = (key: string) => {
    setSettings(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      await AdminService.updateSettings(settings);
      dispatch(addToast({ type: 'success', title: 'Settings Saved', message: 'System settings have been updated successfully.' }));
    } catch (err: any) {
      dispatch(addToast({ type: 'error', title: 'Save Failed', message: err.message || 'Failed to save settings.' }));
    } finally {
      setSaving(false);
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
          <h1 className="text-2xl font-bold text-white">System Settings</h1>
          <p className="text-gray-400 mt-1">Configure system behavior and security policies</p>
        </div>
        <button
          onClick={handleSave}
          disabled={saving}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-600/50 text-white rounded-lg transition-colors font-medium"
        >
          {saving ? (
            <Loader2 size={16} className="animate-spin" />
          ) : (
            <Save size={16} />
          )}
          {saving ? 'Saving...' : 'Save Settings'}
        </button>
      </div>

      {error && (
        <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-4 text-red-400 text-sm">
          {error}
        </div>
      )}

      {/* System Configuration */}
      <div className="bg-[#1e1e2e] border border-[#2e2e3e] rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-[#2e2e3e]">
          <h2 className="text-lg font-semibold text-white flex items-center gap-2">
            <Settings size={18} className="text-blue-400" />
            System Configuration
          </h2>
        </div>
        <div className="divide-y divide-[#2e2e3e]">
          {/* Maintenance Mode */}
          <div className="flex items-center justify-between px-6 py-4">
            <div className="flex items-center gap-4">
              <div className="p-2 bg-yellow-500/20 rounded-lg">
                <Shield size={18} className="text-yellow-400" />
              </div>
              <div>
                <p className="text-white font-medium">Maintenance Mode</p>
                <p className="text-gray-400 text-sm">Restrict access to administrators only during maintenance</p>
              </div>
            </div>
            <button
              onClick={() => handleToggle('maintenanceMode')}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                settings.maintenanceMode ? 'bg-yellow-500' : 'bg-gray-600'
              }`}
            >
              <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                settings.maintenanceMode ? 'translate-x-6' : 'translate-x-1'
              }`} />
            </button>
          </div>

          {/* Debug Logging */}
          <div className="flex items-center justify-between px-6 py-4">
            <div className="flex items-center gap-4">
              <div className="p-2 bg-green-500/20 rounded-lg">
                <Bug size={18} className="text-green-400" />
              </div>
              <div>
                <p className="text-white font-medium">Debug Logging</p>
                <p className="text-gray-400 text-sm">Enable verbose logging for debugging purposes</p>
              </div>
            </div>
            <button
              onClick={() => handleToggle('debugLogging')}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                settings.debugLogging ? 'bg-green-500' : 'bg-gray-600'
              }`}
            >
              <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                settings.debugLogging ? 'translate-x-6' : 'translate-x-1'
              }`} />
            </button>
          </div>
        </div>
      </div>

      {/* Security Policies (Static Info) */}
      <div className="bg-[#1e1e2e] border border-[#2e2e3e] rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-[#2e2e3e]">
          <h2 className="text-lg font-semibold text-white flex items-center gap-2">
            <Lock size={18} className="text-purple-400" />
            Security Policies
          </h2>
        </div>
        <div className="divide-y divide-[#2e2e3e]">
          <div className="flex items-center justify-between px-6 py-4">
            <div className="flex items-center gap-4">
              <div className="p-2 bg-blue-500/20 rounded-lg">
                <Clock size={18} className="text-blue-400" />
              </div>
              <div>
                <p className="text-white font-medium">Session Timeout</p>
                <p className="text-gray-400 text-sm">JWT token expiration duration</p>
              </div>
            </div>
            <span className="text-gray-300 font-mono text-sm bg-[#16161e] px-3 py-1.5 rounded-lg border border-[#2e2e3e]">24 hours</span>
          </div>

          <div className="flex items-center justify-between px-6 py-4">
            <div className="flex items-center gap-4">
              <div className="p-2 bg-purple-500/20 rounded-lg">
                <Key size={18} className="text-purple-400" />
              </div>
              <div>
                <p className="text-white font-medium">Password Policy</p>
                <p className="text-gray-400 text-sm">Minimum password requirements</p>
              </div>
            </div>
            <span className="text-gray-300 font-mono text-sm bg-[#16161e] px-3 py-1.5 rounded-lg border border-[#2e2e3e]">6+ characters</span>
          </div>
        </div>
      </div>
    </div>
  );
}
