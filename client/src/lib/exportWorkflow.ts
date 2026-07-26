/**
 * Workflow Export Utility
 * Handles exporting workflows as downloadable JSON files
 */

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5065';

export interface ExportResult {
  success: boolean;
  workflow?: {
    id: string;
    name: string;
  };
  error?: string;
}

/**
 * Export a workflow by ID
 * Triggers a download of the workflow JSON file
 */
export async function exportWorkflow(workflowId: string): Promise<ExportResult> {
  try {
    const token = localStorage.getItem('token');
    if (!token) {
      return { success: false, error: 'Not authenticated' };
    }

    const response = await fetch(`${API_BASE_URL}/api/workflows/${workflowId}/export`, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      const errorData = await response.json();
      return { success: false, error: errorData.error?.message || 'Export failed' };
    }

    // Get the filename from Content-Disposition header
    const contentDisposition = response.headers.get('Content-Disposition');
    let filename = `workflow_${workflowId}.workflow.json`;
    if (contentDisposition) {
      const match = contentDisposition.match(/filename="(.+)"/);
      if (match) {
        filename = match[1];
      }
    }

    // Download the file
    const blob = await response.blob();
    downloadBlob(blob, filename);

    // Try to parse response for result info
    const data = await response.json().catch(() => ({}));

    return {
      success: true,
      workflow: data.workflow,
    };
  } catch (error: any) {
    console.error('Export workflow error:', error);
    return { success: false, error: error.message || 'Export failed' };
  }
}

/**
 * Download a blob as a file
 */
function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/**
 * Validate an import file before importing
 */
export async function validateImportFile(file: File): Promise<{
  valid: boolean;
  errors: string[];
  warnings: string[];
  preview: {
    name: string;
    description: string | null;
    nodeCount: number;
    edgeCount: number;
  } | null;
}> {
  try {
    const text = await file.text();
    const data = JSON.parse(text);

    const token = localStorage.getItem('token');
    if (!token) {
      return {
        valid: false,
        errors: ['Not authenticated'],
        warnings: [],
        preview: null,
      };
    }

    const response = await fetch(`${API_BASE_URL}/api/workflows/import/validate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: text, // Send raw text to preserve the original JSON
    });

    if (!response.ok) {
      const errorData = await response.json();
      return {
        valid: false,
        errors: [errorData.error?.message || 'Validation failed'],
        warnings: [],
        preview: null,
      };
    }

    const result = await response.json();
    return {
      valid: result.valid,
      errors: result.errors || [],
      warnings: result.warnings || [],
      preview: result.preview || null,
    };
  } catch (error: any) {
    if (error instanceof SyntaxError) {
      return {
        valid: false,
        errors: ['Invalid JSON format'],
        warnings: [],
        preview: null,
      };
    }
    return {
      valid: false,
      errors: [error.message || 'Validation failed'],
      warnings: [],
      preview: null,
    };
  }
}

/**
 * Import a workflow from a file
 */
export async function importWorkflow(file: File): Promise<{
  success: boolean;
  workflow?: {
    id: string;
    name: string;
  };
  error?: string;
}> {
  try {
    const text = await file.text();
    const data = JSON.parse(text);

    const token = localStorage.getItem('token');
    if (!token) {
      return { success: false, error: 'Not authenticated' };
    }

    const response = await fetch(`${API_BASE_URL}/api/workflows/import`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: text,
    });

    if (!response.ok) {
      const errorData = await response.json();
      return { success: false, error: errorData.error?.message || 'Import failed' };
    }

    const result = await response.json();

    return {
      success: true,
      workflow: result.workflow,
    };
  } catch (error: any) {
    if (error instanceof SyntaxError) {
      return { success: false, error: 'Invalid JSON format' };
    }
    return { success: false, error: error.message || 'Import failed' };
  }
}

/**
 * Export multiple workflows as a zip file (future feature)
 */
export async function exportMultipleWorkflows(workflowIds: string[]): Promise<ExportResult> {
  const results = [];

  for (const id of workflowIds) {
    const result = await exportWorkflow(id);
    results.push({ id, ...result });

    // Small delay to avoid rate limiting
    await new Promise((resolve) => setTimeout(resolve, 500));
  }

  const allSuccess = results.every((r) => r.success);

  return {
    success: allSuccess,
    error: allSuccess ? undefined : 'Some workflows failed to export',
  };
}
