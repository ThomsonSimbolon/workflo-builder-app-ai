'use client';

import { useState, useCallback, useRef } from 'react';
import { Upload, FileJson, AlertCircle, CheckCircle, X, Loader2 } from 'lucide-react';
import { validateImportFile, importWorkflow } from '@/lib/exportWorkflow';
import { Button } from '@/components/ui/Button';
import { useDispatch } from 'react-redux';
import { addToast } from '@/lib/store/slices/uiSlice';

interface ImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onImportSuccess?: (workflowId: string) => void;
}

export function ImportModal({ isOpen, onClose, onImportSuccess }: ImportModalProps) {
  const dispatch = useDispatch();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [validationResult, setValidationResult] = useState<{
    valid: boolean;
    errors: string[];
    warnings: string[];
    preview: {
      name: string;
      description: string | null;
      nodeCount: number;
      edgeCount: number;
    } | null;
  } | null>(null);
  const [isValidating, setIsValidating] = useState(false);
  const [isImporting, setIsImporting] = useState(false);

  const handleFileSelect = useCallback(async (selectedFile: File) => {
    setFile(selectedFile);
    setIsValidating(true);
    setValidationResult(null);

    try {
      const result = await validateImportFile(selectedFile);
      setValidationResult(result);
    } catch (error) {
      setValidationResult({
        valid: false,
        errors: ['Failed to validate file'],
        warnings: [],
        preview: null,
      });
    } finally {
      setIsValidating(false);
    }
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      const droppedFile = e.dataTransfer.files[0];
      if (droppedFile && droppedFile.name.endsWith('.json')) {
        handleFileSelect(droppedFile);
      } else {
        dispatch(
          addToast({
            type: 'error',
            title: 'Invalid File',
            message: 'Please drop a .json file',
          })
        );
      }
    },
    [handleFileSelect, dispatch]
  );

  const handleImport = async () => {
    if (!file || !validationResult?.valid) return;

    setIsImporting(true);
    try {
      const result = await importWorkflow(file);

      if (result.success) {
        dispatch(
          addToast({
            type: 'success',
            title: 'Import Successful',
            message: `Workflow "${result.workflow?.name}" imported successfully`,
          })
        );
        onImportSuccess?.(result.workflow?.id || '');
        handleClose();
      } else {
        dispatch(
          addToast({
            type: 'error',
            title: 'Import Failed',
            message: result.error || 'Failed to import workflow',
          })
        );
      }
    } catch (error) {
      dispatch(
        addToast({
          type: 'error',
          title: 'Import Failed',
          message: 'An unexpected error occurred',
        })
      );
    } finally {
      setIsImporting(false);
    }
  };

  const handleClose = () => {
    setFile(null);
    setValidationResult(null);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="bg-slate-900 border border-white/10 rounded-2xl shadow-2xl w-full max-w-lg mx-4">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-blue-500/10">
              <FileJson className="w-5 h-5 text-blue-400" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-white">Import Workflow</h2>
              <p className="text-xs text-slate-400">Import from .workflow.json file</p>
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
        <div className="p-4 space-y-4">
          {/* Drop Zone */}
          <div
            className={`
              relative border-2 border-dashed rounded-xl p-8 text-center transition-colors
              ${file ? 'border-blue-500/50 bg-blue-500/5' : 'border-slate-700 hover:border-slate-600'}
              ${isValidating ? 'opacity-50 pointer-events-none' : ''}
            `}
            onDrop={handleDrop}
            onDragOver={(e) => e.preventDefault()}
            onClick={() => fileInputRef.current?.click()}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".json"
              className="hidden"
              onChange={(e) => {
                const selectedFile = e.target.files?.[0];
                if (selectedFile) handleFileSelect(selectedFile);
              }}
            />

            {isValidating ? (
              <div className="flex flex-col items-center gap-3">
                <Loader2 className="w-8 h-8 text-blue-400 animate-spin" />
                <p className="text-sm text-slate-400">Validating file...</p>
              </div>
            ) : file ? (
              <div className="flex flex-col items-center gap-3">
                <FileJson className="w-8 h-8 text-blue-400" />
                <div>
                  <p className="text-sm font-medium text-white">{file.name}</p>
                  <p className="text-xs text-slate-400">{(file.size / 1024).toFixed(1)} KB</p>
                </div>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setFile(null);
                    setValidationResult(null);
                  }}
                  className="text-xs text-slate-400 hover:text-white"
                >
                  Remove file
                </button>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-3">
                <Upload className="w-8 h-8 text-slate-500" />
                <div>
                  <p className="text-sm text-slate-400">
                    Drop a .workflow.json file here, or{' '}
                    <span className="text-blue-400 cursor-pointer hover:underline">browse</span>
                  </p>
                  <p className="text-xs text-slate-500 mt-1">
                    Export workflows from this app to create backup files
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Validation Results */}
          {validationResult && (
            <div className="space-y-3">
              {/* Preview */}
              {validationResult.preview && (
                <div className="bg-slate-800/50 rounded-lg p-3 space-y-2">
                  <h4 className="text-xs font-medium text-slate-300 uppercase tracking-wide">
                    Preview
                  </h4>
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div>
                      <span className="text-slate-400">Name:</span>
                      <p className="text-white font-medium">{validationResult.preview.name}</p>
                    </div>
                    <div>
                      <span className="text-slate-400">Nodes:</span>
                      <p className="text-white">{validationResult.preview.nodeCount}</p>
                    </div>
                    <div>
                      <span className="text-slate-400">Edges:</span>
                      <p className="text-white">{validationResult.preview.edgeCount}</p>
                    </div>
                  </div>
                </div>
              )}

              {/* Errors */}
              {validationResult.errors.length > 0 && (
                <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-3">
                  <div className="flex items-center gap-2 mb-2">
                    <AlertCircle className="w-4 h-4 text-red-400" />
                    <h4 className="text-sm font-medium text-red-400">Errors</h4>
                  </div>
                  <ul className="space-y-1">
                    {validationResult.errors.map((error, i) => (
                      <li key={i} className="text-xs text-red-300">
                        • {error}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Warnings */}
              {validationResult.warnings.length > 0 && (
                <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-lg p-3">
                  <div className="flex items-center gap-2 mb-2">
                    <AlertCircle className="w-4 h-4 text-yellow-400" />
                    <h4 className="text-sm font-medium text-yellow-400">Warnings</h4>
                  </div>
                  <ul className="space-y-1">
                    {validationResult.warnings.map((warning, i) => (
                      <li key={i} className="text-xs text-yellow-300">
                        • {warning}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Valid */}
              {validationResult.valid && validationResult.errors.length === 0 && (
                <div className="bg-green-500/10 border border-green-500/20 rounded-lg p-3">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-green-400" />
                    <p className="text-sm text-green-400">File is valid and ready to import</p>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 p-4 border-t border-white/10">
          <Button variant="ghost" onClick={handleClose}>
            Cancel
          </Button>
          <Button
            onClick={handleImport}
            disabled={!validationResult?.valid || isImporting}
            isLoading={isImporting}
          >
            {isImporting ? 'Importing...' : 'Import Workflow'}
          </Button>
        </div>
      </div>
    </div>
  );
}
