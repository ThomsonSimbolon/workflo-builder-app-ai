import { NodeData, ExecutorResult } from './types';
import { get, set, cloneDeep } from 'lodash';

/**
 * Data Transformer Executor
 * 
 * Transforms input data using mapping, template, or custom logic.
 * 
 * Config:
 * {
 *   mode: 'mapping' | 'template',
 *   mapping: [{ target: 'path.to.target', source: 'path.to.source', value: 'staticValue' }],
 *   template: 'Hello {{data.name}}',
 * }
 */
export const executeDataTransformer = async (node: NodeData, input: unknown): Promise<ExecutorResult> => {
  const config = node.data.config || {};
  const mode = config.mode || 'mapping';
  
  let result: any = {};

  console.log(`[DataTransformer] Node ${node.id} — Mode: ${mode}`);

  if (mode === 'mapping') {
    // Start with empty object or clone of input if configured? 
    // Usually mapping creates a NEW clean object, but some might want to append.
    // Let's assume new object for now to be clean.
    result = {};

    const mappings = Array.isArray(config.mapping) ? config.mapping : [];
    
    for (const map of mappings) {
      if (!map.target) continue;

      let value;
      // 1. Static Value
      if (map.value !== undefined) {
        value = map.value;
      } 
      // 2. Source Path
      else if (map.source) {
        value = get(input, map.source);
      }

      set(result, map.target, value);
    }
  } else if (mode === 'template') {
    const template = config.template || '';
    // Simple interpolation: {{ path.to.val }}
    result = {
      text: template.replace(/\{\{([^}]+)\}\}/g, (_: string, path: string) => {
        const val = get(input, path.trim());
        return val !== undefined ? String(val) : '';
      })
    };
  }

  return {
    output: {
        ...result,
        // Preserve original input metadata availability if needed, 
        // but typically transformers replace the payload.
        // We can expose previous input under a helper key if requested.
        _prev: input, 
    },
  };
};
