'use client';

import { useState, useEffect } from 'react';
import { useAppSelector } from '@/lib/store/hooks';
import DashboardHeader from '@/components/dashboard/DashboardHeader';
import { Key, Plus, Trash2, ShieldCheck, Lock, Globe, UserCheck, Loader2, AlertCircle, CheckCircle2 } from 'lucide-react';
import { parseErrorMessage } from '@/lib/utils';

interface CredentialItem {
  id: string;
  name: string;
  key: string;
  scope: 'GLOBAL' | 'USER';
  maskedValue: string;
  owner?: { name: string; email: string };
  createdAt: string;
}

export default function CredentialsPage() {
  const { user, token } = useAppSelector((state) => state.auth);
  const [credentials, setCredentials] = useState<CredentialItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const [name, setName] = useState('');
  const [key, setKey] = useState('');
  const [value, setValue] = useState('');
  const [scope, setScope] = useState<'USER' | 'GLOBAL'>('USER');

  const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5065';

  const fetchCredentials = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${API_BASE}/api/credentials`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(parseErrorMessage(data, 'Failed to load credentials'));
      }
      setCredentials(Array.isArray(data.credentials) ? data.credentials : []);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch credentials');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) {
      fetchCredentials();
    }
  }, [token]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !key || !value) return;

    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch(`${API_BASE}/api/credentials`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ name, key, value, scope }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(parseErrorMessage(data, 'Failed to save credential'));
      }

      setSuccessMessage(`Credential "${data.credential?.key}" saved securely with AES-256-GCM encryption!`);
      setShowModal(false);
      setName('');
      setKey('');
      setValue('');
      fetchCredentials();

      setTimeout(() => setSuccessMessage(null), 4000);
    } catch (err: any) {
      setError(err.message || 'Failed to create credential');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string, credKey: string) => {
    if (!confirm(`Are you sure you want to delete credential "${credKey}"?`)) return;

    try {
      const res = await fetch(`${API_BASE}/api/credentials/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(parseErrorMessage(data, 'Failed to delete credential'));
      }
      fetchCredentials();
    } catch (err: any) {
      alert(err.message || 'Failed to delete credential');
    }
  };

  const isAdmin = user?.role === 'ADMIN';

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200">
      <DashboardHeader user={user ? { name: user.name, email: user.email, role: user.role } : null} />

      <div className="mx-auto max-w-6xl p-8">
        {/* Banner Notification */}
        {successMessage && (
          <div className="mb-6 flex items-center gap-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-emerald-300 shadow-lg animate-in fade-in">
            <CheckCircle2 className="h-5 w-5 flex-shrink-0" />
            <span className="text-sm font-medium">{successMessage}</span>
          </div>
        )}

        <header className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold text-white">Credentials & Secret Vault</h1>
              <span className="flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-400">
                <ShieldCheck className="h-3.5 w-3.5" /> AES-256 Encrypted
              </span>
            </div>
            <p className="mt-1 text-slate-400 text-sm">
              Securely store third-party API Keys, Bearer Tokens, and SMTP Passwords. Reference them in nodes using <code className="text-blue-400 bg-slate-900 px-1.5 py-0.5 rounded font-mono">{"{{credentials.KEY_NAME}}"}</code>.
            </p>
          </div>

          <button
            onClick={() => setShowModal(true)}
            className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 font-medium text-white shadow-lg shadow-blue-500/20 transition-all hover:bg-blue-500"
          >
            <Plus className="h-4 w-4" />
            Add Secret
          </button>
        </header>

        {error && (
          <div className="mb-6 flex items-center gap-3 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-red-300">
            <AlertCircle className="h-5 w-5 flex-shrink-0" />
            <span className="text-sm">{error}</span>
          </div>
        )}

        {/* Credentials Grid */}
        {loading ? (
          <div className="flex items-center justify-center py-20 text-slate-500">
            <Loader2 className="h-6 w-6 animate-spin mr-2" /> Loading secret vault...
          </div>
        ) : credentials.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-800 bg-slate-900/30 py-16 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-800 text-slate-500 mb-4">
              <Key className="h-7 w-7 text-slate-400" />
            </div>
            <h3 className="text-lg font-semibold text-white">No Credentials Stored</h3>
            <p className="mt-1 text-sm text-slate-500 max-w-sm">
              Your secret vault is currently empty. Add your API Keys to safely use them across workflows.
            </p>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {credentials.map((item) => (
              <div
                key={item.id}
                className="group relative flex flex-col justify-between rounded-xl border border-white/10 bg-slate-900/60 p-6 backdrop-blur-md transition-all hover:border-blue-500/40 hover:bg-slate-900"
              >
                <div>
                  <div className="flex items-start justify-between">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-500/10 text-blue-400">
                      <Key className="h-5 w-5" />
                    </div>
                    <span
                      className={`flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium ${
                        item.scope === 'GLOBAL'
                          ? 'border-purple-500/30 bg-purple-500/10 text-purple-400'
                          : 'border-slate-700 bg-slate-800 text-slate-400'
                      }`}
                    >
                      {item.scope === 'GLOBAL' ? <Globe className="h-3 w-3" /> : <UserCheck className="h-3 w-3" />}
                      {item.scope}
                    </span>
                  </div>

                  <h3 className="mt-4 font-semibold text-white group-hover:text-blue-400 transition-colors">
                    {item.name}
                  </h3>

                  <div className="mt-2 flex items-center justify-between rounded-lg bg-slate-950 p-2.5 font-mono text-xs text-slate-300 border border-white/5">
                    <span className="text-blue-400 font-bold">{item.key}</span>
                    <span className="text-slate-500 select-none flex items-center gap-1">
                      <Lock className="h-3 w-3" /> {item.maskedValue}
                    </span>
                  </div>
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-white/5 pt-4 text-xs text-slate-500">
                  <span>Created {new Date(item.createdAt).toLocaleDateString()}</span>
                  <button
                    onClick={() => handleDelete(item.id, item.key)}
                    className="p-1.5 rounded-lg text-slate-500 hover:text-red-400 hover:bg-red-500/10 transition-colors"
                    title="Delete Secret"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add Secret Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-2xl">
            <h2 className="text-xl font-bold text-white mb-1">Add New Secret</h2>
            <p className="text-xs text-slate-400 mb-6">
              Secrets are encrypted using AES-256-GCM before being stored in the database.
            </p>

            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase text-slate-400 mb-1">Display Name</label>
                <input
                  type="text"
                  placeholder="e.g. OpenAI Production Key"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  className="w-full rounded-xl border border-slate-800 bg-slate-950 px-4 py-2.5 text-sm text-white focus:border-blue-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-slate-400 mb-1">
                  Key Reference Variable Name
                </label>
                <input
                  type="text"
                  placeholder="e.g. OPENAI_API_KEY"
                  value={key}
                  onChange={(e) => setKey(e.target.value.toUpperCase().replace(/[^A-Z0-9_]/g, '_'))}
                  required
                  className="w-full rounded-xl border border-slate-800 bg-slate-950 px-4 py-2.5 font-mono text-sm text-blue-400 focus:border-blue-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-slate-400 mb-1">
                  Secret Value (Plaintext)
                </label>
                <input
                  type="password"
                  placeholder="sk-proj-..."
                  value={value}
                  onChange={(e) => setValue(e.target.value)}
                  required
                  className="w-full rounded-xl border border-slate-800 bg-slate-950 px-4 py-2.5 text-sm text-white focus:border-blue-500 focus:outline-none"
                />
              </div>

              {isAdmin && (
                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-400 mb-1">Scope</label>
                  <select
                    value={scope}
                    onChange={(e) => setScope(e.target.value as any)}
                    className="w-full rounded-xl border border-slate-800 bg-slate-950 px-4 py-2.5 text-sm text-white focus:border-blue-500 focus:outline-none"
                  >
                    <option value="USER">Personal User Scope</option>
                    <option value="GLOBAL">Global Admin Scope</option>
                  </select>
                </div>
              )}

              <div className="mt-6 flex justify-end gap-3 pt-4 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="rounded-xl border border-slate-700 bg-slate-800 px-4 py-2 text-sm font-medium text-slate-300 hover:bg-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2 text-sm font-medium text-white shadow-lg hover:bg-blue-500 disabled:opacity-50"
                >
                  {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                  Encrypt & Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
