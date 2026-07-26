'use client';

import { useState } from 'react';
import { useReactFlow } from 'reactflow';
import { useAppSelector, useAppDispatch } from '@/lib/store/hooks';
import { Sparkles, Loader2, Send, AlertTriangle, X } from 'lucide-react';
import { parseErrorMessage } from '@/lib/utils';
import { addToast } from '@/lib/store/slices/uiSlice';

export default function AICopilotBar() {
  const [instruction, setInstruction] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorModal, setErrorModal] = useState<string | null>(null);

  const reactFlow = useReactFlow();
  const dispatch = useAppDispatch();
  const { token } = useAppSelector((state) => state.auth);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!instruction.trim() || !reactFlow) return;

    setLoading(true);
    setErrorModal(null);
    try {
      const currentNodes = reactFlow.getNodes();
      const currentEdges = reactFlow.getEdges();

      const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5065';
      const res = await fetch(`${API_BASE}/api/ai/copilot`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          instruction,
          currentGraph: { nodes: currentNodes, edges: currentEdges },
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(parseErrorMessage(data, 'AI Copilot failed to process request'));
      }

      if (data.graph && Array.isArray(data.graph.nodes)) {
        reactFlow.setNodes(data.graph.nodes);
        reactFlow.setEdges(data.graph.edges || []);
        setInstruction('');
        dispatch(addToast({ type: 'success', message: 'Canvas updated by AI Copilot!' }));
      }
    } catch (err: any) {
      setErrorModal(err.message || 'AI Copilot modification failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* Floating Copilot Bar */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-40 w-full max-w-xl px-4 pointer-events-auto">
        <form
          onSubmit={handleSubmit}
          className="flex items-center gap-2 rounded-2xl border border-purple-500/40 bg-slate-900/90 p-2 shadow-[0_10px_30px_rgba(0,0,0,0.5)] backdrop-blur-xl transition-all focus-within:border-purple-500 focus-within:shadow-[0_0_25px_rgba(168,85,247,0.3)]"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-purple-500/20 text-purple-400 flex-shrink-0">
            <Sparkles className="h-4 w-4 animate-pulse" />
          </div>

          <input
            type="text"
            value={instruction}
            onChange={(e) => setInstruction(e.target.value)}
            placeholder="Ask AI Copilot to modify canvas (e.g. 'Add delay 5m node before email')..."
            className="w-full bg-transparent text-xs text-white placeholder:text-slate-500 focus:outline-none"
          />

          <button
            type="submit"
            disabled={loading || !instruction.trim()}
            className="flex h-9 w-9 items-center justify-center rounded-xl bg-purple-600 text-white shadow-md hover:bg-purple-500 transition-all disabled:opacity-40 flex-shrink-0"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
          </button>
        </form>
      </div>

      {/* User Friendly Notification Modal instead of browser alert */}
      {errorModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-md rounded-2xl border border-red-500/30 bg-slate-900 p-6 shadow-2xl relative overflow-hidden">
            <div className="flex items-start gap-4">
              <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-red-500/10 text-red-400">
                <AlertTriangle className="h-5 w-5" />
              </div>
              <div className="flex-1">
                <h3 className="text-base font-bold text-white mb-1">AI Execution Notice</h3>
                <p className="text-xs text-slate-300 leading-relaxed font-mono bg-slate-950 p-3 rounded-lg border border-white/5 break-words">
                  {errorModal}
                </p>
                <p className="mt-3 text-[11px] text-slate-400">
                  Tip: Make sure your AI Key (starting with <code className="text-purple-400">AIza...</code> or <code className="text-purple-400">sk-...</code>) matches your configured AI Gateway in Secret Vault or <code className="text-blue-400">.env</code>.
                </p>
              </div>
            </div>

            <div className="mt-6 flex justify-end">
              <button
                onClick={() => setErrorModal(null)}
                className="rounded-xl bg-slate-800 hover:bg-slate-700 px-4 py-2 text-xs font-semibold text-white transition-colors"
              >
                Close Notice
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
