
import { sequelize, User, Workflow, WorkflowVersion, WorkflowExecution, WorkflowExecutionStep } from '../models';
import { workflowQueue } from '../services/queue';
import { config } from '../config';

// Mock Data
const MOCK_USER = {
  email: 'test@example.com',
  name: 'Test User',
  role: 'ADMIN',
  passwordHash: 'hash',
};

const WAIT_TIME_MS = 15000;

const runVerification = async () => {
  console.log('--- Starting Priority 1 Verification ---');

  // 1. Connect DB
  await sequelize.authenticate();
  await sequelize.sync({ force: true }); // RESET DB for clean state

  // 2. Create User
  const user = await User.create(MOCK_USER as any);

  // 3. Create Workflow & Version (Mocking JSON definition for now)
  const workflow = await Workflow.create({
    name: 'Test Workflow',
    ownerId: user.id,
    description: 'Testing 1 Node = 1 Job',
  });

  const definition = {
    nodes: [
      { id: 'start', type: 'trigger', data: { label: 'Start' } },
      { id: 'node-1', type: 'action', data: { label: 'Action 1' } },
      { id: 'end', type: 'action', data: { label: 'End' } },
    ],
    edges: [
      { id: 'e1', source: 'start', target: 'node-1' },
      { id: 'e2', source: 'node-1', target: 'end' },
    ],
  };

  const version = await WorkflowVersion.create({
    workflowId: workflow.id,
    versionNumber: 1,
    status: 'ACTIVE',
    definition,
  });

  await workflow.update({ activeVersionId: version.id });

 // 4. (Worker is running in background)

  // 5. Trigger Execution (Simulate Controller Logic)
  console.log('[Test] Triggering Execution...');
  const execution = await WorkflowExecution.create({
    workflowId: workflow.id,
    workflowVersionId: version.id,
    triggerType: 'MANUAL',
    status: 'PENDING',
    context: { foo: 'bar' },
  });

  const startNode = definition.nodes.find((n) => n.type === 'trigger');

  // Enqueue First Job
  await workflowQueue.add('execute-node', {
    executionId: execution.id,
    workflowVersionId: execution.workflowVersionId,
    nodeId: startNode!.id,
    input: execution.context,
  });

  console.log(`[Test] Execution ${execution.id} triggered.`);

  // 6. Wait for execution (Polling)
  console.log(`[Test] Polling DB for ${WAIT_TIME_MS}ms...`);
  
  let steps: WorkflowExecutionStep[] = [];
  const startTime = Date.now();

  while (Date.now() - startTime < WAIT_TIME_MS) {
    steps = await WorkflowExecutionStep.findAll({
      where: { executionId: execution.id },
      order: [['createdAt', 'ASC']],
    });
    console.log(`[Polling] Steps found: ${steps.length}`);
    
    if (steps.length === 3) break;
    await new Promise(r => setTimeout(r, 1000));
  }

  // 7. Verification Checks
  console.log('\n--- Results ---');

  console.log(`Steps recorded in DB: ${steps.length}`);
  steps.forEach(s => console.log(` - Step: ${s.nodeId} [${s.status}]`));

  // Assertions
  let passed = true;
  if (steps.length !== 3) {
    console.error(`❌ FAILED: Expected 3 steps. Found ${steps.length}`);
    passed = false;
  } else {
    // Verify Order/Types
    if (steps[0].nodeId !== 'start') passed = false;
    if (steps[1].nodeId !== 'node-1') passed = false;
    if (steps[2].nodeId !== 'end') passed = false;
  }

  // Cleanup
  await sequelize.close();
  await workflowQueue.close();

  if (passed) {
    console.log('\n✅ VERIFICATION PASSED: 1 Node = 1 Job verified via DB.');
    process.exit(0);
  } else {
    console.error('\n❌ VERIFICATION FAILED');
    process.exit(1);
  }
};

runVerification().catch(err => {
  console.error(err);
  process.exit(1);
});
