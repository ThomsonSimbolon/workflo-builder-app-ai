'use client';

import { Eye } from 'lucide-react';

export default function ViewerInfoBanner() {
  return (
    <div className="mb-8 flex items-start gap-4 rounded-xl border border-blue-500/20 bg-blue-500/10 p-4 text-blue-200 backdrop-blur-sm sm:items-center">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-500/20 text-blue-400">
        <Eye className="h-5 w-5" />
      </div>
      <div>
        <h3 className="font-semibold text-blue-100">You are in View-Only mode</h3>
        <p className="mt-1 text-sm text-blue-300">
          You can monitor workflows and execution history, but cannot make changes.
        </p>
      </div>
    </div>
  );
}
