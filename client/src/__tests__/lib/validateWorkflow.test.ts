import { validateWorkflow, ValidationResult, ValidationError } from '../../lib/validateWorkflow';
import { Node, Edge } from 'reactflow';

// Helper to create mock nodes
const createMockNode = (overrides: Partial<Node> = {}): Node => ({
  id: 'test-node-1',
  type: 'action',
  position: { x: 100, y: 100 },
  data: { label: 'Test Node', config: {} },
  ...overrides,
});

describe('validateWorkflow', () => {
  describe('graph-level validation', () => {
    it('should return error when no trigger node exists', () => {
      const nodes: Node[] = [
        createMockNode({ id: 'action-1', type: 'action' }),
        createMockNode({ id: 'action-2', type: 'action' }),
      ];
      const edges: Edge[] = [];

      const result = validateWorkflow(nodes, edges);

      expect(result.valid).toBe(false);
      expect(result.errors.some((e: any) => e.message === 'Workflow must have at least one Trigger node')).toBe(true);
    });

    it('should pass with trigger node', () => {
      const nodes: Node[] = [
        createMockNode({ id: 'trigger-1', type: 'trigger' }),
      ];
      const edges: Edge[] = [];

      const result = validateWorkflow(nodes, edges);

      expect(result.errors.some((e: any) => e.message.includes('Trigger'))).toBe(false);
    });

    it('should warn about disconnected trigger nodes', () => {
      const nodes: Node[] = [
        createMockNode({ id: 'trigger-1', type: 'trigger' }),
      ];
      const edges: Edge[] = [];

      const result = validateWorkflow(nodes, edges);

      expect(result.warnings.some((e: any) => e.message.includes('not connected'))).toBe(true);
    });

    it('should warn about disconnected action nodes', () => {
      const nodes: Node[] = [
        createMockNode({ id: 'trigger-1', type: 'trigger' }),
        createMockNode({ id: 'action-1', type: 'action' }),
      ];
      const edges: Edge[] = [];

      const result = validateWorkflow(nodes, edges);

      expect(result.warnings.some((e: any) => e.message.includes('disconnected'))).toBe(true);
    });

    it('should pass with connected nodes', () => {
      const nodes: Node[] = [
        createMockNode({ id: 'trigger-1', type: 'trigger' }),
        createMockNode({ id: 'action-1', type: 'action' }),
      ];
      const edges: Edge[] = [
        {
          id: 'edge-1',
          source: 'trigger-1',
          target: 'action-1',
          sourceHandle: null,
          targetHandle: null,
          type: 'custom',
        },
      ];

      const result = validateWorkflow(nodes, edges);

      expect(result.valid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });
  });

  describe('node configuration validation', () => {
    it('should return error for action node without URL', () => {
      const nodes: Node[] = [
        createMockNode({ id: 'trigger-1', type: 'trigger' }),
        createMockNode({
          id: 'action-1',
          type: 'action',
          data: { label: 'HTTP Action', config: {} },
        }),
      ];
      const edges: Edge[] = [
        {
          id: 'edge-1',
          source: 'trigger-1',
          target: 'action-1',
          sourceHandle: null,
          targetHandle: null,
          type: 'custom',
        },
      ];

      const result = validateWorkflow(nodes, edges);

      expect(result.errors.some((e: any) => e.message.includes('url'))).toBe(true);
    });

    it('should pass for action node with URL', () => {
      const nodes: Node[] = [
        createMockNode({ id: 'trigger-1', type: 'trigger' }),
        createMockNode({
          id: 'action-1',
          type: 'action',
          data: { label: 'HTTP Action', config: { url: 'https://api.example.com' } },
        }),
      ];
      const edges: Edge[] = [
        {
          id: 'edge-1',
          source: 'trigger-1',
          target: 'action-1',
          sourceHandle: null,
          targetHandle: null,
          type: 'custom',
        },
      ];

      const result = validateWorkflow(nodes, edges);

      expect(result.errors.some((e: any) => e.message.includes('url'))).toBe(false);
    });

    it('should return error for condition node without required fields', () => {
      const nodes: Node[] = [
        createMockNode({ id: 'trigger-1', type: 'trigger' }),
        createMockNode({
          id: 'condition-1',
          type: 'condition',
          data: { label: 'Check Condition', config: {} },
        }),
      ];
      const edges: Edge[] = [
        {
          id: 'edge-1',
          source: 'trigger-1',
          target: 'condition-1',
          sourceHandle: null,
          targetHandle: null,
          type: 'custom',
        },
      ];

      const result = validateWorkflow(nodes, edges);

      expect(result.errors.some((e: any) => e.message.includes('field'))).toBe(true);
    });

    it('should pass for condition node with required fields', () => {
      const nodes: Node[] = [
        createMockNode({ id: 'trigger-1', type: 'trigger' }),
        createMockNode({
          id: 'condition-1',
          type: 'condition',
          data: {
            label: 'Check Condition',
            config: { field: 'status', operator: 'equals', value: 'active' },
          },
        }),
      ];
      const edges: Edge[] = [
        {
          id: 'edge-1',
          source: 'trigger-1',
          target: 'condition-1',
          sourceHandle: null,
          targetHandle: null,
          type: 'custom',
        },
      ];

      const result = validateWorkflow(nodes, edges);

      expect(result.errors.some((e: any) => e.message.includes('field'))).toBe(false);
    });
  });

  describe('edge validation', () => {
    it('should handle edges from non-existent nodes', () => {
      const nodes: Node[] = [
        createMockNode({ id: 'trigger-1', type: 'trigger' }),
      ];
      const edges: Edge[] = [
        {
          id: 'edge-1',
          source: 'trigger-1',
          target: 'non-existent-node',
          sourceHandle: null,
          targetHandle: null,
          type: 'custom',
        },
      ];

      const result = validateWorkflow(nodes, edges);

      // Should have warnings for disconnected nodes
      expect(result.warnings.length).toBeGreaterThan(0);
    });
  });

  describe('return value structure', () => {
    it('should return valid result structure', () => {
      const nodes: Node[] = [
        createMockNode({ id: 'trigger-1', type: 'trigger' }),
      ];
      const edges: Edge[] = [];

      const result = validateWorkflow(nodes, edges);

      expect(result).toHaveProperty('valid');
      expect(result).toHaveProperty('errors');
      expect(result).toHaveProperty('warnings');
      expect(Array.isArray(result.errors)).toBe(true);
      expect(Array.isArray(result.warnings)).toBe(true);
    });
  });
});
