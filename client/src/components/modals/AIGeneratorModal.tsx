'use client';

import { useState } from 'react';
import { useAppSelector } from '@/lib/store/hooks';
import { Sparkles, X, Loader2, Bot, ArrowRight, Zap, Lightbulb } from 'lucide-react';
import { parseErrorMessage } from '@/lib/utils';

interface AIGeneratorModalProps {
  isOpen: boolean;
  onClose: () => void;
  onApplyGraph: (graph: { nodes: any[]; edges: any[] }) => void;
}

const PRESET_PROMPTS = [
  'Buatkan alur webhook customer lead, format data, dan kirim notifikasi ke Slack',
  'Process paid order events, check stock > 0, and issue customer PDF invoice',
  'Cron timer daily backup database, compress gzip, and upload to S3 bucket',
  'Catch user sign up, delay 10 minutes, and send welcome email onboarding',
];

export default function AIGeneratorModal({
  isOpen,
  onClose,
  onApplyGraph,
}: AIGeneratorModalProps) {
  const { token } = useAppSelector((state) => state.auth);
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleGenerate = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!prompt.trim()) return;

    setLoading(true);
    setError(null);
    try {
      const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5065';
      const res = await fetch(`${API_BASE}/api/ai/generate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ prompt }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(parseErrorMessage(data, 'Failed to generate workflow with Gemini 2.5 Flash'));
      }

      if (data.graph && Array.isArray(data.graph.nodes)) {
        onApplyGraph(data.graph);
        onClose();
        setPrompt('');
      } else {
        throw new Error('AI response did not return valid graph nodes');
      }
    } catch (err: any) {
      setError(err.message || 'AI Generation failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md animate-in fade-in">
      <div className="w-full max-w-xl rounded-2xl border border-purple-500/30 bg-slate-900 shadow-[0_0_50px_rgba(168,85,247,0.25)] p-6 relative overflow-hidden">
        {/* Glow Header Accent */}
        <div className="absolute -top-24 -left-24 h-48 w-48 rounded-full bg-purple-500/20 blur-3xl" />
        <div className="absolute -top-24 -right-24 h-48 w-48 rounded-full bg-blue-500/20 blur-3xl" />

        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-white/10 pb-4 relative z-10">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-purple-500 to-indigo-600 text-white shadow-lg shadow-purple-500/30">
              <Sparkles className="h-5 w-5 animate-pulse" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                AI Workflow Generator
                <span className="rounded-full bg-purple-500/10 border border-purple-500/30 px-2.5 py-0.5 text-[10px] font-bold text-purple-400">
                  Gemini 2.5 Flash
                </span>
              </h2>
              <p className="text-xs text-slate-400">
                Describe your desired business logic in natural language.
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleGenerate} className="mt-5 space-y-4 relative z-10">
          <div>
            <label className="block text-xs font-semibold uppercase text-slate-300 mb-2 flex items-center gap-1.5">
              <Bot className="h-4 w-4 text-purple-400" />
              Workflow Prompt Instruction
            </label>
            <textarea
              rows={4}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="e.g. Buatkan workflow untuk menangkap webhook customer lead, format nama & email, lalu kirim notifikasi Slack dan simpan ke database..."
              className="w-full rounded-xl border border-white/10 bg-slate-950 p-3.5 text-sm text-slate-100 placeholder:text-slate-600 focus:border-purple-500 focus:outline-none focus:ring-1 focus:ring-purple-500/50"
            />
          </div>

          {/* Preset Suggestions */}
          <div>
            <div className="text-[11px] font-semibold uppercase text-slate-400 mb-2 flex items-center gap-1">
              <Lightbulb className="h-3.5 w-3.5 text-amber-400" /> Sample Prompts
            </div>
            <div className="flex flex-wrap gap-2">
              {PRESET_PROMPTS.map((preset, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setPrompt(preset)}
                  className="rounded-lg border border-white/5 bg-slate-950/60 px-3 py-1.5 text-left text-xs text-slate-300 hover:border-purple-500/30 hover:bg-slate-800 hover:text-white transition-all truncate max-w-full"
                >
                  ✨ {preset}
                </button>
              ))}
            </div>
          </div>

          {error && (
            <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-300">
              {error}
            </div>
          )}

          {/* Submit Actions */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-white/10">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-700 bg-slate-800 px-4 py-2 text-xs font-medium text-slate-300 hover:bg-slate-700 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading || !prompt.trim()}
              className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 px-5 py-2 text-xs font-semibold text-white shadow-lg shadow-purple-500/25 hover:from-purple-500 hover:to-indigo-500 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Generating with Gemini 2.5...
                </>
              ) : (
                <>
                  <Zap className="h-4 w-4 fill-current" />
                  Generate Canvas Graph
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
