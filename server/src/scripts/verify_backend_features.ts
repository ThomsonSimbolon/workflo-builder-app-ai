
import { sequelize, User, Workflow, WorkflowVersion, WorkflowExecution } from '../models';
import { WorkflowDefinition } from '../types/workflow';
import { validateDefinition } from '../controllers/WorkflowController'; // We can test logic directly or mock req/res

// Mocking Request/Response for Controller Unit Testing
const mockRequest = (body: any, params: any = {}, user: any = {}) => ({
  body,
  params,
  user,
} as any);

const mockResponse = () => {
  const res: any = {};
  res.status = (code: number) => {
    res.statusCode = code;
    return res;
  };
  res.json = (data: any) => {
    res.data = data;
    return res;
  };
  return res;
};

const runVerification = async () => {
  console.log('--- Starting Backend Features Verification ---');

  await sequelize.authenticate();
  await sequelize.sync({ force: true }); // Clean DB

  // 1. Setup Data
  const user = await User.create({
    email: 'test@example.com',
    name: 'Test User',
    role: 'ADMIN',
    passwordHash: 'hash',
  } as any);

  const workflow = await Workflow.create({
    name: 'Test Workflow',
    ownerId: user.id,
    description: 'Test',
  });

  // Create Versions
  await WorkflowVersion.create({
    workflowId: workflow.id,
    versionNumber: 1,
    status: 'DEPRECATED',
    definition: { nodes: [], edges: [] },
  });
  
  const v2 = await WorkflowVersion.create({
    workflowId: workflow.id,
    versionNumber: 2,
    status: 'ACTIVE',
    definition: { 
        nodes: [
            { id: '1', type: 'trigger', data: { label: 'Start' }, executionPolicy: { retryCount: 3 } }
        ], 
        edges: [] 
    },
  });

  // 2. Verify getVersions Logic (simulating Controller)
  console.log('[Test] Verifying getVersions...');
  const versions = await WorkflowVersion.findAll({
      where: { workflowId: workflow.id },
      attributes: ['id', 'versionNumber', 'status'],
      order: [['versionNumber', 'DESC']],
  });
  
  if (versions.length === 2 && versions[0].versionNumber === 2) {
      console.log('✅ getVersions: Returned correct versions in order.');
  } else {
      console.error('❌ getVersions: Failed.', versions);
  }

  // 3. Verify getCurrentExecution
  console.log('[Test] Verifying getCurrentExecution...');
  // Case A: No Execution
  let exec = await WorkflowExecution.findOne({
      where: { workflowId: workflow.id, status: 'RUNNING' }
  });
  if (exec === null) console.log('✅ getCurrentExecution: Correctly returned null for no execution.');

  // Case B: Active Execution
  await WorkflowExecution.create({
      workflowId: workflow.id,
      workflowVersionId: v2.id,
      triggerType: 'MANUAL',
      status: 'RUNNING',
      context: {},
  });
  
  exec = await WorkflowExecution.findOne({
      where: { workflowId: workflow.id, status: 'RUNNING' }
  });
  if (exec && exec.status === 'RUNNING') console.log('✅ getCurrentExecution: Found running execution.');

  // 4. Verify validateDefinition Logic
  console.log('[Test] Verifying Validation Logic...');
  
  // Valid Def
  const validDef: WorkflowDefinition = {
      nodes: [{ id: '1', type: 'trigger', data: { label: 'Start' } }],
      edges: []
  };
  
  // Policies (Valid)
  const policyDef: WorkflowDefinition = {
      nodes: [{ 
          id: '1', 
          type: 'trigger', 
          data: { label: 'Start' },
          executionPolicy: { retryCount: 5, timeoutMs: 1000, errorStrategy: 'RETRY' }
      }],
      edges: []
  };

  // Invalid Def (Cycle/Missing Trigger - simple check from controller)
  const invalidDef: WorkflowDefinition = {
      nodes: [{ id: '2', type: 'action', data: { label: 'No Trigger' } }],
      edges: []
  };

  // We can't easily call the controller function directly without a full mock, 
  // but we can replicate the logic or instantiate the controller if exported functions are pure enough.
  // The controller functions exported are async (req, res).
  
  const { validateDefinition } = require('../controllers/WorkflowController');
  
  // Test Valid
  let req = mockRequest(validDef);
  let res = mockResponse();
  await validateDefinition(req, res);
  if (res.data.valid === true) console.log('✅ Validation: Valid definition passed.');
  else console.error('❌ Validation: Valid definition failed.', res.data);

  // Test Invalid (No Trigger)
  req = mockRequest(invalidDef);
  res = mockResponse();
  await validateDefinition(req, res);
  if (res.data.valid === false && res.data.errors[0].message.includes('trigger')) {
      console.log('✅ Validation: Missing trigger detected.');
  } else {
      console.error('❌ Validation: Missing trigger NOT detected.', res.data);
  }

  // Test Invalid Policy
  const invalidPolicyDef = {
      nodes: [{ 
        id: '1', type: 'trigger', data: {}, 
        executionPolicy: { retryCount: 20 } // Limit is 10
      }],
      edges: []
  };
  req = mockRequest(invalidPolicyDef);
  res = mockResponse();
  await validateDefinition(req, res);
  if (res.data.valid === false && res.data.errors.some((e: any) => e.message.includes('Retry count'))) {
       console.log('✅ Validation: Policy limit detected.');
  } else {
       console.error('❌ Validation: Policy limit NOT detected.', res.data);
  }

  await sequelize.close();
};

runVerification().catch(console.error);
