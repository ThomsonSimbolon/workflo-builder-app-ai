import Link from 'next/link';
import { Github, Twitter, Linkedin } from 'lucide-react';
import { Logo } from '@/components/ui/Logo';

export function Footer() {
  return (
    <footer className="bg-slate-950 border-t border-slate-900 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex flex-col items-center md:items-start gap-4">
            <Logo />
            <p className="text-slate-500 text-sm">
              © {new Date().getFullYear()} Workflow Builder. All rights reserved.
            </p>
          </div>
          
          <div className="flex gap-8">
            <Link href="#" className="text-slate-400 hover:text-white transition-colors text-sm">Privacy</Link>
            <Link href="#" className="text-slate-400 hover:text-white transition-colors text-sm">Terms</Link>
            <Link href="#" className="text-slate-400 hover:text-white transition-colors text-sm">Docs</Link>
          </div>

          <div className="flex gap-4">
             <Link href="#" className="text-slate-400 hover:text-white transition-colors">
                <Github className="h-5 w-5" />
             </Link>
             <Link href="#" className="text-slate-400 hover:text-white transition-colors">
                <Twitter className="h-5 w-5" />
             </Link>
             <Link href="#" className="text-slate-400 hover:text-white transition-colors">
                <Linkedin className="h-5 w-5" />
             </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
