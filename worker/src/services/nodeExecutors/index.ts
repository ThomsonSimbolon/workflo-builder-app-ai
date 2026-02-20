/**
 * Node Executor Registry
 * 
 * Maps node types (and action sub-types) to their executor functions.
 * The execution engine calls getExecutor(node) to get the right handler.
 */

import { NodeData, NodeExecutor, ExecutorResult } from './types';
import { executeTrigger } from './triggerExecutor';
import { executeHttpRequest } from './httpRequestExecutor';
import { executeDelay } from './delayExecutor';
import { executeCondition } from './conditionExecutor';
import { executeSwitch } from './switchExecutor';
import { executeDataTransformer } from './dataTransformerExecutor';
import { executeForEach } from './forEachExecutor';
import { executeErrorHandler } from './errorHandlerExecutor';
import { executeSubWorkflow } from './subWorkflowExecutor';
import { executeMerge } from './mergeExecutor';
import { executeParallel } from './parallelExecutor';
import { executeWebhookResponse } from './webhookResponseExecutor';
import { executeFilter } from './filterExecutor';
import { executeAggregator } from './aggregatorExecutor';
import { executeSetVariable } from './setVariableExecutor';
import { executeWaitEvent } from './waitEventExecutor';
import { executeCode } from './codeExecutor';
import { executeNotification } from './notificationExecutor';
import { executeScheduleTimer } from './scheduleTimerExecutor';
import { executeHumanApproval } from './humanApprovalExecutor';
import { executeWhileLoop } from './whileLoopExecutor';
import { executeCache } from './cacheExecutor';
import { executeRateLimiter } from './rateLimiterExecutor';

// Re-export types for convenience
export { ExecutorResult, NodeData } from './types';

/**
 * Action sub-type registry.
 * When a node has type 'action', we dispatch based on node.data.actionType
 * (or fall back to a label-based heuristic).
 */
const actionExecutors: Record<string, NodeExecutor> = {
  HTTP_REQUEST: executeHttpRequest,
  DELAY: executeDelay,
  TRANSFORM: executeDataTransformer,
  FOREACH: executeForEach,
  SWITCH: executeSwitch,
  ERROR_HANDLER: executeErrorHandler,
};

/**
 * Top-level node type registry.
 */
const nodeTypeExecutors: Record<string, NodeExecutor> = {
  trigger: executeTrigger,
  condition: executeCondition, // Legacy
  switch: executeSwitch,
  delay: executeDelay,
  transform: executeDataTransformer,
  iterator: executeForEach,
  error_handler: executeErrorHandler,
  sub_workflow: executeSubWorkflow,
  merge: executeMerge,
  parallel: executeParallel,
  webhook_response: executeWebhookResponse,
  filter: executeFilter,
  aggregator: executeAggregator,
  set_variable: executeSetVariable,
  wait_event: executeWaitEvent,
  code: executeCode,
  notification: executeNotification,
  schedule_timer: executeScheduleTimer,
  approval: executeHumanApproval,
  while_loop: executeWhileLoop,
  cache: executeCache,
  rate_limiter: executeRateLimiter,
};

/**
 * Default executor for action nodes that don't have a specific actionType.
 * Simulates work so workflows don't break for unconfigured nodes.
 */
const executeGenericAction: NodeExecutor = async (node, input) => {
  console.log(`[GenericActionExecutor] Node ${node.id} (${node.data.label}) — executing`);

  // Small delay to simulate processing
  await new Promise((resolve) => setTimeout(resolve, 200));

  return {
    output: {
      nodeId: node.id,
      timestamp: new Date().toISOString(),
      message: `${node.data.label} executed successfully`,
      prevInput: input,
    },
  };
};

/**
 * Label-to-actionType mapping for backward compatibility.
 * When nodes are dragged from the sidebar they may not have actionType set,
 * so we try to infer it from the label.
 */
const labelToActionType: Record<string, string> = {
  'http request': 'HTTP_REQUEST',
  'delay': 'DELAY',
  'transform': 'TRANSFORM',
  'switch': 'SWITCH',
  'for each': 'FOREACH',
  'error handler': 'ERROR_HANDLER',
  'sub-workflow': 'SUB_WORKFLOW',
  'merge': 'MERGE',
  'parallel': 'PARALLEL',
  'webhook response': 'WEBHOOK_RESPONSE',
  'filter': 'FILTER',
  'aggregator': 'AGGREGATOR',
  'set variable': 'SET_VARIABLE',
  'wait for event': 'WAIT_EVENT',
  'code': 'CODE',
  'notification': 'NOTIFICATION',
  'schedule timer': 'SCHEDULE_TIMER',
  'human approval': 'APPROVAL',
  'while loop': 'WHILE_LOOP',
  'cache': 'CACHE',
  'rate limiter': 'RATE_LIMITER',
};

/**
 * Resolve the correct executor for a given node.
 */
export const getExecutor = (node: NodeData): NodeExecutor => {
  // 1. Check top-level type (trigger, condition)
  if (nodeTypeExecutors[node.type]) {
    return nodeTypeExecutors[node.type];
  }

  // 2. For action nodes, check actionType first
  if (node.type === 'action') {
    const actionType = node.data.actionType;

    if (actionType && actionExecutors[actionType]) {
      return actionExecutors[actionType];
    }

    // 3. Fall back to label-based inference
    const labelKey = (node.data.label || '').toLowerCase().trim();
    const inferredType = labelToActionType[labelKey];

    if (inferredType && actionExecutors[inferredType]) {
      console.log(`[Registry] Inferred actionType "${inferredType}" from label "${node.data.label}"`);
      return actionExecutors[inferredType];
    }

    // 4. Generic action fallback
    return executeGenericAction;
  }

  // 5. Unknown type — generic fallback
  console.warn(`[Registry] Unknown node type: "${node.type}", using generic executor`);
  return executeGenericAction;
};
