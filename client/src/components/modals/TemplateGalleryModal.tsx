'use client';

import { useState } from 'react';
import { WORKFLOW_TEMPLATES, WorkflowTemplate } from '@/lib/templates';
import { LayoutTemplate, Sparkles, ArrowRight, X, Layers, Check } from 'lucide-react';

interface TemplateGalleryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectTemplate: (template: WorkflowTemplate) => void;
}

export default function TemplateGalleryModal({
  isOpen,
  onClose,
  onSelectTemplate,
}: TemplateGalleryModalProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  if (!isOpen) return null;

  const categories = ['All', 'Automation', 'E-Commerce', 'DevOps'];

  const filteredTemplates =
    selectedCategory === 'All'
      ? WORKFLOW_TEMPLATES
      : WORKFLOW_TEMPLATES.filter((t) => t.category === selectedCategory);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md animate-in fade-in">
      <div className="flex h-[85vh] w-full max-w-4xl flex-col rounded-2xl border border-slate-800 bg-slate-900 shadow-2xl overflow-hidden">
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-slate-800 px-6 py-4 bg-slate-950">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500/10 text-blue-400">
              <LayoutTemplate className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                Workflow Template Gallery
                <span className="flex items-center gap-1 text-xs font-normal text-amber-400 bg-amber-500/10 border border-amber-500/20 px-2 py-0.5 rounded-full">
                  <Sparkles className="h-3 w-3" /> 1-Click Install
                </span>
              </h2>
              <p className="text-xs text-slate-400">
                Choose a pre-built starter template to quickly jumpstart your business logic.
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-white transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-2 border-b border-slate-800/80 px-6 py-3 bg-slate-900/50">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-all ${
                selectedCategory === cat
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'bg-slate-800/60 text-slate-400 hover:bg-slate-800 hover:text-slate-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Templates Grid */}
        <div className="flex-1 overflow-y-auto p-6 grid gap-4 sm:grid-cols-2">
          {filteredTemplates.map((template) => (
            <div
              key={template.id}
              className="group flex flex-col justify-between rounded-xl border border-white/10 bg-slate-950/70 p-5 transition-all hover:border-blue-500/50 hover:bg-slate-950 hover:shadow-lg"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="rounded-full border border-slate-700 bg-slate-800 px-2.5 py-0.5 text-[10px] font-semibold text-slate-300">
                    {template.category}
                  </span>
                  <span className="flex items-center gap-1 text-[11px] text-slate-500">
                    <Layers className="h-3 w-3" /> {template.nodes.length} Nodes
                  </span>
                </div>

                <h3 className="mt-3 font-semibold text-white group-hover:text-blue-400 transition-colors">
                  {template.name}
                </h3>
                <p className="mt-2 text-xs text-slate-400 leading-relaxed">
                  {template.description}
                </p>
              </div>

              <div className="mt-6 border-t border-white/5 pt-4">
                <button
                  onClick={() => {
                    onSelectTemplate(template);
                    onClose();
                  }}
                  className="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600/90 py-2.5 text-xs font-medium text-white transition-all hover:bg-blue-600 group-hover:shadow-md group-hover:shadow-blue-500/20"
                >
                  <span>Use Template</span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
