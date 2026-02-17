
import { NodeData } from '../types';

// Mock Queue (for delay executor which imports addNodeJob from queue)
jest.mock('../../queue', () => ({
    addNodeJob: jest.fn(),
    workflowQueue: { add: jest.fn() }
}));

// Mock Models
const mockExecSave = jest.fn();
const mockStepUpdate = jest.fn();
const mockStepSave = jest.fn();

jest.mock('../../../models', () => ({
    WorkflowExecution: {
        findByPk: jest.fn().mockResolvedValue({
            id: 'exec-1',
            status: 'RUNNING',
            save: mockExecSave
        })
    },
    WorkflowVersion: {
        findByPk: jest.fn().mockImplementation((id) => Promise.resolve({
            id: id,
            definition: {
                nodes: [],
                edges: []
            } 
        }))
    },
    WorkflowExecutionStep: {
        findOne: jest.fn().mockResolvedValue(null),
        create: jest.fn().mockResolvedValue({
            update: mockStepUpdate,
            save: mockStepSave,
            status: 'RUNNING'
        }),
        findAll: jest.fn().mockResolvedValue([])
    }
}));

// Mock Execution Service methods if needed
// logic requiring execution.ts is bypassed by testing executors directly.

describe('Advanced Nodes Execution', () => {
    
    afterEach(() => {
        jest.clearAllMocks();
    });

    test('Data Transformer - Mapping Mode', async () => {
        const node: NodeData = {
            id: 'node-transform',
            type: 'transform',
            data: {
                label: 'Transform',
                config: {
                    mode: 'mapping',
                    mapping: [
                        { target: 'check', value: true },
                        { target: 'userName', source: 'user.name' }
                    ]
                }
            }
        };

        const mod = await import('../dataTransformerExecutor');
        const result = await mod.executeDataTransformer(node, { user: { name: 'Alice' } });
        
        expect(result.output).toEqual({
            check: true,
            userName: 'Alice',
            _prev: { user: { name: 'Alice' } }
        });
    });

    test('Switch Node - Branching', async () => {
         const node: NodeData = {
            id: 'node-switch',
            type: 'switch',
            data: {
                label: 'Switch',
                config: {
                    expression: 'status',
                    cases: [
                        { value: 'active', branchId: 'h1' },
                        { value: 'inactive', branchId: 'h2' }
                    ],
                    defaultBranchId: 'h-default'
                }
            }
        };

        const mod = await import('../switchExecutor');
        
        // Case 1: Active
        const res1 = await mod.executeSwitch(node, { status: 'active' });
        expect(res1.branch).toBe('h1');

        // Case 2: Default
        const res2 = await mod.executeSwitch(node, { status: 'unknown' });
        expect(res2.branch).toBe('h-default');
    });

    test('Delay Node - Short Delay', async () => {
         const node: NodeData = {
            id: 'node-delay',
            type: 'delay',
            data: { label: 'Wait', config: { delayMs: 100 } }
        };
        const mod = await import('../delayExecutor');
        const start = Date.now();
        await mod.executeDelay(node, {});
        expect(Date.now() - start).toBeGreaterThanOrEqual(100);
    });

     test('Delay Node - Long Delay (System Action)', async () => {
         const node: NodeData = {
            id: 'node-delay',
            type: 'delay',
            data: { label: 'Wait', config: { delayMs: 5000 } }
        };
        const mod = await import('../delayExecutor');
        const res = await mod.executeDelay(node, {});
        
        expect(res.systemAction).toBeDefined();
        expect(res.systemAction?.type).toBe('DELAY');
        expect(res.systemAction?.delayMs).toBe(5000);
    });

    test('ForEach Node - Spawn Iterator', async () => {
         const node: NodeData = {
            id: 'node-foreach',
            type: 'iterator',
            data: { label: 'Loop', config: { itemsPath: 'items' } }
        };
        const mod = await import('../forEachExecutor');
        const res = await mod.executeForEach(node, { items: ['A', 'B'] });
        
        expect(res.systemAction).toBeDefined();
        expect(res.systemAction?.type).toBe('SPAWN_ITERATOR');
        expect(res.systemAction?.items).toHaveLength(2);
        expect(res.systemAction?.items![0].item).toBe('A');
    });

});
