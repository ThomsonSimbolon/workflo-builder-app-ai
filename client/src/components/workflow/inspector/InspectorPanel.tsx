'use client';

import React, { useState, useEffect } from 'react';
import { useAppSelector, useAppDispatch } from '@/lib/store/hooks';
import { selectNode } from '@/lib/store/slices/nodeSlice';
import { useReactFlow } from 'reactflow';
import { 
  Settings, 
  Info, 
  Layers, 
  Sliders, 
  Code, 
  AlertTriangle,
  Clock,
  Trash2,
} from 'lucide-react';
import { DelayConfig } from './DelayConfig';
import { SwitchConfig } from './SwitchConfig';
import { TransformConfig } from './TransformConfig';
import { ForEachConfig } from './ForEachConfig';
import { TriggerConfig } from './TriggerConfig';
import { ActionConfig } from './ActionConfig';
import { ConditionConfig } from './ConditionConfig';
import { ErrorHandlerConfig } from './ErrorHandlerConfig';
import { SubWorkflowConfig } from './SubWorkflowConfig';
import { MergeConfig } from './MergeConfig';
import { ParallelConfig } from './ParallelConfig';
import { WebhookResponseConfig } from './WebhookResponseConfig';
import { FilterConfig } from './FilterConfig';
import { AggregatorConfig } from './AggregatorConfig';
import { SetVariableConfig } from './SetVariableConfig';
import { WaitEventConfig } from './WaitEventConfig';
import { CodeConfig } from './CodeConfig';
import { NotificationConfig } from './NotificationConfig';
import { ScheduleTimerConfig } from './ScheduleTimerConfig';
import { HumanApprovalConfig } from './HumanApprovalConfig';
import { WhileLoopConfig } from './WhileLoopConfig';
import { CacheConfig } from './CacheConfig';
import { RateLimiterConfig } from './RateLimiterConfig';

const getInputSchema = (type: string) => {
  const schemas: Record<string, object> = {
    trigger: { type: 'object', properties: { url: { type: 'string', description: 'Webhook endpoint URL' }, method: { enum: ['GET', 'POST', 'PUT', 'DELETE'] }, headers: { type: 'object' } } },
    action: { type: 'object', properties: { url: { type: 'string' }, method: { enum: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'] }, body: { type: 'object' }, headers: { type: 'object' } } },
    condition: { type: 'object', properties: { field: { type: 'string', description: 'Field to evaluate' }, operator: { enum: ['equals', 'not_equals', 'gt', 'lt', 'contains'] }, value: { type: 'any', description: 'Value to compare against' } } },
    delay: { type: 'object', properties: { delayMs: { type: 'number', description: 'Delay duration in milliseconds' } } },
    transform: { type: 'object', properties: { mode: { enum: ['mapping', 'template'], description: 'Transform mode' }, mapping: { type: 'array', items: { type: 'object', properties: { source: { type: 'string' }, target: { type: 'string' } } } } } },
    switch: { type: 'object', properties: { expression: { type: 'string', description: 'Value to match against cases' }, cases: { type: 'array', items: { type: 'object', properties: { value: { type: 'string' }, branchId: { type: 'string' } } } } } },
    iterator: { type: 'object', properties: { itemsPath: { type: 'string', description: 'Path to array in input JSON' } } },
    error_handler: { type: 'object', properties: { error: { type: 'string', description: 'Error message from failed node' }, failedNodeId: { type: 'string' }, originalInput: { type: 'any' } } },
    sub_workflow: { type: 'object', properties: { workflowId: { type: 'string' }, inputMapping: { type: 'object' } } },
    merge: { type: 'object', properties: { mode: { enum: ['wait_all', 'first'] } } },
    parallel: { type: 'object', properties: { branches: { type: 'array', items: { type: 'string' } } } },
    webhook_response: { type: 'object', properties: { statusCode: { type: 'number' }, body: { type: 'any' } } },
    filter: { type: 'object', properties: { itemsPath: { type: 'string' }, field: { type: 'string' }, operator: { type: 'string' }, value: { type: 'any' } } },
    aggregator: { type: 'object', properties: { mode: { enum: ['array', 'sum', 'count', 'concat'] } } },
    set_variable: { type: 'object', properties: { variableName: { type: 'string' }, value: { type: 'any' }, expression: { type: 'string' } } },
    wait_event: { type: 'object', properties: { eventName: { type: 'string' }, timeoutMs: { type: 'number' } } },
    code: { type: 'object', properties: { language: { enum: ['javascript', 'typescript'] }, code: { type: 'string' } } },
    notification: { type: 'object', properties: { channel: { enum: ['email', 'slack', 'discord', 'webhook'] }, recipient: { type: 'string' }, message: { type: 'string' } } },
    schedule_timer: { type: 'object', properties: { cron: { type: 'string' }, fixedDelayMs: { type: 'number' } } },
    approval: { type: 'object', properties: { approver: { type: 'string' }, message: { type: 'string' }, timeoutMs: { type: 'number' } } },
    while_loop: { type: 'object', properties: { field: { type: 'string' }, operator: { type: 'string' }, value: { type: 'any' }, maxIterations: { type: 'number' } } },
    cache: { type: 'object', properties: { operation: { enum: ['get', 'set', 'delete'] }, key: { type: 'string' }, ttl: { type: 'number' } } },
    rate_limiter: { type: 'object', properties: { maxRequests: { type: 'number' }, windowMs: { type: 'number' } } },
  };
  return schemas[type] || { type: 'object', properties: { data: { type: 'any' } } };
};

const getOutputSchema = (type: string) => {
  const schemas: Record<string, object> = {
    trigger: { type: 'object', properties: { body: { type: 'any', description: 'Request body payload' }, headers: { type: 'object' }, query: { type: 'object' } } },
    action: { type: 'object', properties: { status: { type: 'number' }, data: { type: 'any' }, headers: { type: 'object' } } },
    condition: { type: 'object', properties: { result: { type: 'boolean', description: 'Evaluation result' }, matchedBranch: { type: 'string', enum: ['true', 'false'] } } },
    delay: { type: 'object', properties: { resumed: { type: 'boolean' }, delayMs: { type: 'number' } } },
    transform: { type: 'object', properties: { data: { type: 'object', description: 'Transformed output' } } },
    switch: { type: 'object', properties: { matchedCase: { type: 'string' }, branch: { type: 'string', description: 'Branch ID to follow' } } },
    iterator: { type: 'object', properties: { currentItem: { type: 'any' }, index: { type: 'number' }, total: { type: 'number' } } },
    error_handler: { type: 'object', properties: { handled: { type: 'boolean' }, error: { type: 'string' }, action: { type: 'string' } } },
    sub_workflow: { type: 'object', properties: { subWorkflowId: { type: 'string' }, result: { type: 'object' } } },
    merge: { type: 'object', properties: { merged: { type: 'boolean' }, data: { type: 'any' }, branchCount: { type: 'number' } } },
    parallel: { type: 'object', properties: { parallelBranches: { type: 'array' } } },
    webhook_response: { type: 'object', properties: { response: { type: 'object', properties: { statusCode: { type: 'number' }, body: { type: 'any' } } } } },
    filter: { type: 'object', properties: { filtered: { type: 'array' }, originalCount: { type: 'number' }, filteredCount: { type: 'number' } } },
    aggregator: { type: 'object', properties: { aggregated: { type: 'any' }, mode: { type: 'string' } } },
    set_variable: { type: 'object', properties: { variableName: { type: 'string' }, value: { type: 'any' } } },
    wait_event: { type: 'object', properties: { waitingFor: { type: 'string' }, status: { type: 'string' } } },
    code: { type: 'object', properties: { result: { type: 'any', description: 'Return value from code' } } },
    notification: { type: 'object', properties: { delivered: { type: 'boolean' }, channel: { type: 'string' } } },
    schedule_timer: { type: 'object', properties: { scheduledDelayMs: { type: 'number' }, nextRunAt: { type: 'string' } } },
    approval: { type: 'object', properties: { status: { type: 'string', enum: ['pending_approval', 'approved', 'rejected'] }, approver: { type: 'string' } } },
    while_loop: { type: 'object', properties: { loopIteration: { type: 'number' }, loopStopped: { type: 'boolean' }, loopReason: { type: 'string' } } },
    cache: { type: 'object', properties: { operation: { type: 'string' }, key: { type: 'string' }, hit: { type: 'boolean' }, value: { type: 'any' } } },
    rate_limiter: { type: 'object', properties: { allowed: { type: 'boolean' }, throttled: { type: 'boolean' }, tokensRemaining: { type: 'number' } } },
  };
  return schemas[type] || { type: 'object', properties: { data: { type: 'any' } } };
};

export default function InspectorPanel() {
  const dispatch = useAppDispatch();
  const { inspectorOpen } = useAppSelector((state) => state.ui);
  const selectedNodeId = useAppSelector((state) => state.node.selectedNodeId);
  const { getNode, setNodes, setEdges } = useReactFlow();
  
  const [activeTab, setActiveTab] = useState<'general' | 'settings' | 'advanced'>('general');

  // Local state for form fields to avoid excessive re-renders on every keystroke
  const [label, setLabel] = useState('');
  const [description, setDescription] = useState('');
  const [timeout, setTimeout] = useState(30000);
  const [retries, setRetries] = useState(3);
  const [errorStrategy, setErrorStrategy] = useState<'fail' | 'continue'>('fail');

  const selectedNode = selectedNodeId ? getNode(selectedNodeId) : null;

  useEffect(() => {
    if (selectedNode) {
        setLabel(selectedNode.data.label || '');
        setDescription(selectedNode.data.description || '');
        setTimeout(selectedNode.data.timeout ?? 30000);
        setRetries(selectedNode.data.retries ?? 3);
        setErrorStrategy(selectedNode.data.errorStrategy || 'fail');
    }
  }, [selectedNodeId, selectedNode]);

  // if (!inspectorOpen) return null; // Removed check to allow animation

  const handleUpdate = (field: string, value: any) => {
    if (!selectedNodeId) return;
    
    setNodes((nds) => 
      nds.map((node) => {
        if (node.id === selectedNodeId) {
            return {
                ...node,
                data: {
                    ...node.data,
                    [field]: value
                }
            };
        }
        return node;
      })
    );
  };

  const handleLabelChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      setLabel(e.target.value);
  };

  const handleLabelBlur = () => {
      handleUpdate('label', label);
  };
  
    const handleDescriptionChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      setDescription(e.target.value);
  };

  const handleDescriptionBlur = () => {
      handleUpdate('description', description);
  };


  const TabButton = ({ id, label, icon: Icon }: { id: string, label: string, icon: any }) => (
    <button
      onClick={() => setActiveTab(id as any)}
      className={`flex flex-1 items-center justify-center gap-2 border-b-2 py-3 text-xs font-medium transition-colors ${
        activeTab === id
          ? 'border-blue-500 text-blue-400'
          : 'border-transparent text-slate-400 hover:text-slate-200'
      }`}
    >
      <Icon className="h-3.5 w-3.5" />
      {label}
    </button>
  );

  return (
    <aside className={`${inspectorOpen ? 'w-96 translate-x-0 opacity-100' : 'w-0 translate-x-full opacity-0 overflow-hidden'} flex flex-col border-l border-white/10 bg-slate-900/90 backdrop-blur-xl transition-all duration-300 h-full`}>
      {/* Header */}
      <div className="flex items-center gap-2 border-b border-white/10 p-4 text-slate-200 bg-slate-900/50">
        <Settings className="h-4 w-4 text-blue-400" />
        <span className="font-semibold">Inspector</span>
      </div>

      {selectedNode ? (
        <>
            {/* Node Identity / Badge */}
             <div className="px-4 py-4 bg-slate-800/30 border-b border-white/5">
                 <div className="flex items-center justify-between mb-2">
                     <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Node ID</span>
                     <span className="text-xs font-mono text-slate-400 truncate max-w-[150px]" title={selectedNode.id}>{selectedNode.id}</span>
                 </div>
                 <div className="flex items-center gap-2">
                    <div className={`
                        flex items-center justify-center h-8 w-8 rounded-lg 
                        ${selectedNode.type === 'trigger' ? 'bg-blue-500/20 text-blue-400' : 'bg-emerald-500/20 text-emerald-400'}
                    `}>
                        <Layers className="h-4 w-4" />
                    </div>
                    <div>
                        <div className="text-sm font-semibold text-white">{selectedNode.data.label}</div>
                        <div className="text-xs text-slate-400 capitalize">{selectedNode.type} Node</div>
                    </div>
                 </div>
             </div>

          {/* Tabs */}
          <div className="flex border-b border-white/10 bg-slate-900/50">
            <TabButton id="general" label="General" icon={Info} />
            <TabButton id="settings" label="Settings" icon={Sliders} />
            <TabButton id="advanced" label="Advanced" icon={Code} />
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto p-4 custom-scrollbar">
            
            {/* GENERAL TAB */}
            {activeTab === 'general' && (
              <div className="flex flex-col gap-5">
                <div className="flex flex-col gap-2">
                  <label className="text-xs font-semibold text-slate-400 uppercase tracking-wide">Label</label>
                  <input
                    type="text"
                    value={label}
                    onChange={handleLabelChange}
                    onBlur={handleLabelBlur}
                    className="w-full rounded-md border border-white/10 bg-slate-800 p-2.5 text-sm text-white focus:border-blue-500 focus:outline-none transition-all placeholder:text-slate-600"
                    placeholder="e.g. Receive Webhook"
                  />
                </div>
                
                 <div className="flex flex-col gap-2">
                  <label className="text-xs font-semibold text-slate-400 uppercase tracking-wide">Description</label>
                  <textarea
                    value={description}
                    onChange={handleDescriptionChange}
                    onBlur={handleDescriptionBlur}
                    className="w-full rounded-md border border-white/10 bg-slate-800 p-2.5 text-sm text-white focus:border-blue-500 focus:outline-none transition-all min-h-[100px] placeholder:text-slate-600 resize-y"
                    placeholder="Describe what this node does..."
                  />
                </div>

                {/* Validation Info (Mock) */}
                <div className="rounded-md bg-yellow-500/10 border border-yellow-500/20 p-3 flex items-start gap-3">
                    <AlertTriangle className="h-4 w-4 text-yellow-500 mt-0.5" />
                    <div className="flex-1">
                        <div className="text-xs font-medium text-yellow-500 mb-1">Configuration Warning</div>
                        <div className="text-xs text-yellow-200/80 leading-relaxed">
                            This node is missing required connection credentials. Please configure them in the Settings tab.
                        </div>
                    </div>
                </div>
              </div>
            )}

            {/* SETTINGS TAB */}
            {activeTab === 'settings' && (
                <div className="flex flex-col gap-6">
                    
                    {/* Dynamic Configuration Forms */}
                    {selectedNode.type === 'trigger' && <TriggerConfig nodeId={selectedNode.id} data={selectedNode.data} />}
                    {(selectedNode.type === 'action') && <ActionConfig nodeId={selectedNode.id} data={selectedNode.data} />}
                    {selectedNode.type === 'condition' && <ConditionConfig nodeId={selectedNode.id} data={selectedNode.data} />}
                    {selectedNode.type === 'delay' && <DelayConfig nodeId={selectedNode.id} data={selectedNode.data} />}
                    {selectedNode.type === 'switch' && <SwitchConfig nodeId={selectedNode.id} data={selectedNode.data} />}
                    {selectedNode.type === 'transform' && <TransformConfig nodeId={selectedNode.id} data={selectedNode.data} />}
                    {selectedNode.type === 'iterator' && <ForEachConfig nodeId={selectedNode.id} data={selectedNode.data} />}
                    {selectedNode.type === 'error_handler' && <ErrorHandlerConfig nodeId={selectedNode.id} data={selectedNode.data} />}
                    {selectedNode.type === 'sub_workflow' && <SubWorkflowConfig nodeId={selectedNode.id} data={selectedNode.data} />}
                    {selectedNode.type === 'merge' && <MergeConfig nodeId={selectedNode.id} data={selectedNode.data} />}
                    {selectedNode.type === 'parallel' && <ParallelConfig nodeId={selectedNode.id} data={selectedNode.data} />}
                    {selectedNode.type === 'webhook_response' && <WebhookResponseConfig nodeId={selectedNode.id} data={selectedNode.data} />}
                    {selectedNode.type === 'filter' && <FilterConfig nodeId={selectedNode.id} data={selectedNode.data} />}
                    {selectedNode.type === 'aggregator' && <AggregatorConfig nodeId={selectedNode.id} data={selectedNode.data} />}
                    {selectedNode.type === 'set_variable' && <SetVariableConfig nodeId={selectedNode.id} data={selectedNode.data} />}
                    {selectedNode.type === 'wait_event' && <WaitEventConfig nodeId={selectedNode.id} data={selectedNode.data} />}
                    {selectedNode.type === 'code' && <CodeConfig nodeId={selectedNode.id} data={selectedNode.data} />}
                    {selectedNode.type === 'notification' && <NotificationConfig nodeId={selectedNode.id} data={selectedNode.data} />}
                    {selectedNode.type === 'schedule_timer' && <ScheduleTimerConfig nodeId={selectedNode.id} data={selectedNode.data} />}
                    {selectedNode.type === 'approval' && <HumanApprovalConfig nodeId={selectedNode.id} data={selectedNode.data} />}
                    {selectedNode.type === 'while_loop' && <WhileLoopConfig nodeId={selectedNode.id} data={selectedNode.data} />}
                    {selectedNode.type === 'cache' && <CacheConfig nodeId={selectedNode.id} data={selectedNode.data} />}
                    {selectedNode.type === 'rate_limiter' && <RateLimiterConfig nodeId={selectedNode.id} data={selectedNode.data} />}

                    <div className="w-full h-px bg-white/5" />

                    {/* Execution Settings */}
                    <div>
                        <h3 className="text-xs font-bold text-white uppercase tracking-wider mb-3 flex items-center gap-2">
                            <Clock className="h-3 w-3" /> Execution
                        </h3>
                         <div className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div className="flex flex-col gap-2">
                                    <label className="text-xs text-slate-400">Timeout (ms)</label>
                                    <input 
                                        type="number" 
                                        className="w-full rounded bg-slate-800 border border-white/10 p-2 text-sm text-slate-200 focus:border-blue-500 outline-none"
                                        placeholder="30000"
                                        value={timeout}
                                        onChange={(e) => setTimeout(Number(e.target.value))}
                                        onBlur={() => handleUpdate('timeout', timeout)}
                                    />
                                </div>
                                <div className="flex flex-col gap-2">
                                    <label className="text-xs text-slate-400">Retries</label>
                                    <input 
                                        type="number" 
                                        className="w-full rounded bg-slate-800 border border-white/10 p-2 text-sm text-slate-200 focus:border-blue-500 outline-none"
                                        placeholder="0"
                                        value={retries}
                                        onChange={(e) => setRetries(Number(e.target.value))}
                                        onBlur={() => handleUpdate('retries', retries)}
                                    />
                                </div>
                            </div>
                        </div>
                    </div>
                    
                    <div className="w-full h-px bg-white/5" />

                    {/* Error Handling */}
                    <div>
                        <h3 className="text-xs font-bold text-white uppercase tracking-wider mb-3 flex items-center gap-2">
                            <AlertTriangle className="h-3 w-3" /> Error Handling
                        </h3>
                         <div className="flex flex-col gap-3">
                            <label className="flex items-center gap-3 p-3 rounded-md border border-white/10 bg-slate-800/50 cursor-pointer hover:bg-slate-800 transition-colors">
                                <input 
                                  type="radio" 
                                  name="error-strategy" 
                                  className="accent-blue-500" 
                                  checked={errorStrategy === 'fail'}
                                  onChange={() => { setErrorStrategy('fail'); handleUpdate('errorStrategy', 'fail'); }}
                                />
                                <div>
                                    <div className="text-sm font-medium text-slate-200">Fail Workflow</div>
                                    <div className="text-xs text-slate-500">Stop execution immediately</div>
                                </div>
                            </label>
                            <label className="flex items-center gap-3 p-3 rounded-md border border-white/10 bg-slate-800/50 cursor-pointer hover:bg-slate-800 transition-colors">
                                <input 
                                  type="radio" 
                                  name="error-strategy" 
                                  className="accent-blue-500" 
                                  checked={errorStrategy === 'continue'}
                                  onChange={() => { setErrorStrategy('continue'); handleUpdate('errorStrategy', 'continue'); }}
                                />
                                <div>
                                    <div className="text-sm font-medium text-slate-200">Continue on Error</div>
                                    <div className="text-xs text-slate-500">Ignore and proceed to next node</div>
                                </div>
                            </label>
                        </div>
                    </div>
                </div>
            )}

            {/* ADVANCED TAB */}
            {activeTab === 'advanced' && selectedNode && (
                <div className="flex flex-col gap-6">
                    <div>
                        <h3 className="text-xs font-bold text-white uppercase tracking-wider mb-3">Input Schema</h3>
                        <div className="bg-slate-950 p-3 rounded-md border border-white/10 font-mono text-xs text-emerald-400 overflow-x-auto">
                            <pre>{JSON.stringify(getInputSchema(selectedNode.type || ''), null, 2)}</pre>
                        </div>
                    </div>

                     <div>
                        <h3 className="text-xs font-bold text-white uppercase tracking-wider mb-3">Output Schema</h3>
                        <div className="bg-slate-950 p-3 rounded-md border border-white/10 font-mono text-xs text-blue-400 overflow-x-auto">
                            <pre>{JSON.stringify(getOutputSchema(selectedNode.type || ''), null, 2)}</pre>
                        </div>
                    </div>

                    {/* Node Metadata */}
                    <div>
                        <h3 className="text-xs font-bold text-white uppercase tracking-wider mb-3">Node Data</h3>
                        <div className="bg-slate-950 p-3 rounded-md border border-white/10 font-mono text-xs text-yellow-400 overflow-x-auto">
                            <pre>{JSON.stringify(selectedNode.data, null, 2)}</pre>
                        </div>
                    </div>
                </div>
            )}
            
          </div>

          {/* Delete Node Button */}
          <div className="p-4 border-t border-white/10">
            <button
              onClick={() => {
                if (!selectedNodeId) return;
                setNodes((nds) => nds.filter((n) => n.id !== selectedNodeId));
                setEdges((eds) => eds.filter((e) => e.source !== selectedNodeId && e.target !== selectedNodeId));
                dispatch(selectNode(null));
              }}
              className="flex w-full items-center justify-center gap-2 rounded-lg border border-red-500/20 bg-red-500/10 px-4 py-2.5 text-sm font-medium text-red-400 hover:bg-red-500/20 transition-colors"
            >
              <Trash2 className="h-4 w-4" />
              Delete Node
            </button>
          </div>
        </>
      ) : (
        <div className="flex flex-col items-center justify-center flex-1 py-12 text-slate-500">
          <div className="h-16 w-16 rounded-full bg-slate-800/50 flex items-center justify-center mb-4">
            <Info className="h-8 w-8 opacity-50" />
          </div>
          <p className="text-sm font-medium">No node selected</p>
          <p className="text-xs max-w-[200px] text-center mt-2 opacity-70">Click on any node in the canvas to view and edit its properties.</p>
        </div>
      )}
    </aside>
  );
}
