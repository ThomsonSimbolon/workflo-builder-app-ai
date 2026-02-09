
import { executeWorkflow } from '../services/execution';
import { Workflow, WorkflowVersion, WorkflowExecution, WorkflowExecutionStep, sequelize } from '../models';
import dotenv from 'dotenv';
import path from 'path';

// Fix path to .env
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const runTest = async () => {
    try {
        await sequelize.authenticate();
        console.log('Database connected.');

        // 1. Create Data
        const workflow = await Workflow.create({
            name: 'Integration Test Workflow',
            description: 'Trigger -> Action -> Action',
            ownerId: 'test-user-id' // Dummy owner ID
        });

        const definition = {
            nodes: [
                { id: 'trigger', type: 'trigger', data: { label: 'Start' } },
                { id: 'step-1', type: 'action', data: { label: 'Step 1' } },
                { id: 'step-2', type: 'action', data: { label: 'Step 2' } },
            ],
            edges: [
                { id: 'e1', source: 'trigger', target: 'step-1' },
                { id: 'e2', source: 'step-1', target: 'step-2' },
            ]
        };

        const version = await WorkflowVersion.create({
            workflowId: workflow.id,
            versionNumber: 1,
            definition,
            status: 'ACTIVE' // or 'DRAFT' depending on enum
        });

        const execution = await WorkflowExecution.create({
            workflowId: workflow.id,
            workflowVersionId: version.id,
            triggerType: 'MANUAL',
            status: 'PENDING',
            context: { test: true }
        });

        console.log(`Created Execution: ${execution.id}`);

        // 2. Run Execution Logic
        console.log('--- Starting Execution ---');
        await executeWorkflow(execution.id, version.id, execution.context);
        console.log('--- Execution Finished ---');

        // 3. Verify Results
        const steps = await WorkflowExecutionStep.findAll({
            where: { executionId: execution.id },
            order: [['createdAt', 'ASC']]
        });

        console.log(`Total Steps Executed: ${steps.length}`);
        steps.forEach((step, index) => {
            console.log(`[Step ${index + 1}] Node: ${step.nodeId}, Status: ${step.status}`);
        });

        if (steps.length === 3 && steps[0].nodeId === 'trigger' && steps[1].nodeId === 'step-1' && steps[2].nodeId === 'step-2') {
            console.log('✅ TEST PASSED: All steps executed in correct order.');
        } else {
            console.error('❌ TEST FAILED: Steps mismatch.');
        }

    } catch (error) {
        console.error('Test Failed:', error);
    } finally {
        await sequelize.close();
        process.exit();
    }
};

runTest();
