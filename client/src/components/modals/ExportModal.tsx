'use client';

import { useState } from 'react';
import { Download, FileJson, CheckCircle, X, Loader2 } from 'lucide-react';
import { exportWorkflow } from '@/lib/exportWorkflow';
import { Button } from '@/components/ui/Button';
import { useDispatch } from 'react-redux';
import { addToast } from '@/lib/store/slices/uiSlice';

interface ExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  workflow: {
    id: string;
    name: string;
  };
}

export function ExportModal({ isOpen, onClose, workflow }: ExportModalProps) {
  const dispatch = useDispatch();
  const [isExporting, setIsExporting] = useState(false);
  const [exportSuccess, setExportSuccess] = useState(false);

  const handleExport = async () => {
    setIsExporting(true);
    setExportSuccess(false);

    try {
      const result = await exportWorkflow(workflow.id);

      if (result.success) {
        setExportSuccess(true);
        dispatch(
          addToast({
            type: 'success',
            title: 'Export Successful',
            message: 'Workflow exported successfully',
          })
        );
        // Auto-close after success
        setTimeout(() => {
          onClose();
        }, 1500);
      } else {
        dispatch(
          addToast({
            type: 'error',
            title: 'Export Failed',
            message: result.error || 'Failed to export workflow',
          })
        );
      }
    } catch (error) {
      dispatch(
        addToast({
          type: 'error',
          title: 'Export Failed',
          message: 'An unexpected error occurred',
        })
      );
    } finally {
      setIsExporting(false);
    }
  };

  const handleClose = () => {
    setExportSuccess(false);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="bg-slate-900 border border-white/10 rounded-2xl shadow-2xl w-full max-w-md mx-4">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-green-500/10">
              <FileJson className="w-5 h-5 text-green-400" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-white">Export Workflow</h2>
              <p className="text-xs text-slate-400">Download as JSON file</p>
            </div>
          </div>
          <button
            onClick={handleClose}
            className="p-2 rounded-lg hover:bg-white/5 text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-4">
          {exportSuccess ? (
            <div className="flex flex-col items-center gap-4 py-4">
              <div className="p-4 rounded-full bg-green-500/10">
                <CheckCircle className="w-12 h-12 text-green-400" />
              </div>
              <div className="text-center">
                <h3 className="text-lg font-medium text-white">Export Complete!</h3>
                <p className="text-sm text-slate-400 mt-1">
                  Your workflow has been downloaded
                </p>
              </div>
            </div>
          ) : (
            <>
              <div className="bg-slate-800/50 rounded-lg p-4">
                <h4 className="text-sm font-medium text-slate-300 mb-3">Export Details</h4>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-sm text-slate-400">Workflow</span>
                    <span className="text-sm text-white font-medium">{workflow.name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-slate-400">Format</span>
                    <span className="text-sm text-white">.workflow.json</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-slate-400">Includes</span>
                    <span className="text-sm text-white">Active version + draft</span>
                  </div>
                </div>
              </div>

              <div className="bg-blue-500/10 border border-blue-500/20 rounded-lg p-3">
                <p className="text-xs text-blue-300">
                  The exported file can be imported into any Workflow Builder instance to create a
                  copy of this workflow.
                </p>
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 p-4 border-t border-white/10">
          <Button variant="ghost" onClick={handleClose}>
            {exportSuccess ? 'Close' : 'Cancel'}
          </Button>
          {!exportSuccess && (
            <Button onClick={handleExport} disabled={isExporting} isLoading={isExporting}>
              {isExporting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Exporting...
                </>
              ) : (
                <>
                  <Download className="w-4 h-4" />
                  Download
                </>
              )}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
