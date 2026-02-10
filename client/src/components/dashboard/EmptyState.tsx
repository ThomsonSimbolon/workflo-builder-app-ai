'use client';

import { FolderOpen } from 'lucide-react';

export default function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-800 bg-slate-900/30 py-16 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-800/50 text-slate-500">
        <FolderOpen className="h-8 w-8" />
      </div>
      <h3 className="mt-4 text-lg font-semibold text-white">
        No workflows available to view yet
      </h3>
      <p className="mt-2 text-sm text-slate-400">
        Workflows will appear here once created by an editor.
      </p>
    </div>
  );
}
