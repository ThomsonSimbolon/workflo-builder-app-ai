import { Workflow } from 'lucide-react';
import Link from 'next/link';

export function Logo({ className = "" }: { className?: string }) {
  return (
    <Link href="/" className={`flex items-center gap-2 group ${className}`}>
        <div className="relative flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600/20 ring-1 ring-blue-500/50 transition-all group-hover:bg-blue-600/30 group-hover:ring-blue-500">
          <Workflow className="h-5 w-5 text-blue-500 transition-colors group-hover:text-blue-400" />
          <div className="absolute inset-0 -z-10 bg-blue-500/20 blur-lg transition-all group-hover:bg-blue-500/30" />
        </div>
        <span className="text-lg font-bold tracking-tight text-white">
          Workflow<span className="text-blue-500">Builder</span>
        </span>
    </Link>
  );
}
