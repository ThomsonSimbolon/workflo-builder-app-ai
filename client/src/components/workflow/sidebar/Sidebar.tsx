'use client';

import React, { useState } from 'react';
import { 
  Zap, 
  Activity, 
  GitBranch, 
  Search, 
  Bot, 
  Database, 
  Mail, 
  Globe, 
  Clock, 
  ArrowRightLeft,
  Timer,
  ListOrdered,
  Shuffle,
  AlertTriangle,
  ChevronRight, 
  ChevronDown, 
  Cpu,
  MessageSquare,
  Workflow,
  Merge,
  GitFork,
  Reply,
  Filter,
  Layers,
  Variable,
  Hourglass,
  FileCode2,
  Bell,
  CalendarClock,
  UserCheck,
  RefreshCw,
  Archive,
  Gauge
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAppSelector } from '@/lib/store/hooks';

interface SidebarItemProps {
  type: string;
  label: string;
  icon: React.ElementType;
  description?: string;
}

const SidebarItem = ({ type, label, icon: Icon, description }: SidebarItemProps) => {
  const onDragStart = (event: React.DragEvent, nodeType: string, nodeLabel: string) => {
    event.dataTransfer.setData('application/reactflow', nodeType);
    event.dataTransfer.setData('application/reactflow/label', nodeLabel);
    event.dataTransfer.effectAllowed = 'move';
  };

  return (
    <div
      className="group flex cursor-grab items-center gap-3 rounded-lg border border-white/5 bg-white/5 p-3 hover:border-blue-500/50 hover:bg-white/10 transition-colors relative"
      onDragStart={(event) => onDragStart(event, type, label)}
      draggable
      title={description} // Component-native tooltip
    >
      <div className="flex h-8 w-8 items-center justify-center rounded-md bg-slate-800 group-hover:bg-blue-500/20 transition-colors">
        <Icon className="h-4 w-4 text-blue-400" />
      </div>
      <span className="text-sm font-medium text-slate-300 group-hover:text-white transition-colors">{label}</span>
      
      {/* Custom Tooltip (Hover) */}
      <div className="absolute left-full top-1/2 -translate-y-1/2 ml-4 w-48 p-2 bg-slate-800 border border-white/10 rounded-md shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-50 pointer-events-none">
        <div className="text-xs font-semibold text-white mb-1">{label}</div>
        <div className="text-[10px] text-slate-400 leading-tight">{description}</div>
        {/* Arrow */}
        <div className="absolute top-1/2 -left-1 -translate-y-1/2 border-t-4 border-b-4 border-r-4 border-t-transparent border-b-transparent border-r-slate-800" />
      </div>
    </div>
  );
};

export default function Sidebar() {
  const { sidebarOpen } = useAppSelector((state) => state.ui);
  const [searchQuery, setSearchQuery] = useState('');
  
  // Category Expansion State
  const [openCategories, setOpenCategories] = useState<Record<string, boolean>>({
      'triggers': true,
      'actions': true,
      'logic': true,
      'ai': true,
      'flow_control': false,
      'data': false,
      'integration': false,
      'advanced': false,
  });

  const toggleCategory = (category: string) => {
      setOpenCategories(prev => ({ ...prev, [category]: !prev[category] }));
  };

  // Node Definitions
  const categories = [
    {
      id: 'triggers',
      label: 'Triggers',
      items: [
        { type: 'trigger', label: 'Webhook', icon: Zap, description: 'Start workflow via HTTP request' },
        { type: 'trigger', label: 'Schedule', icon: Clock, description: 'Trigger on a fixed schedule (CRON)' },
        { type: 'trigger', label: 'Manual', icon: Activity, description: 'Trigger manually from dashboard' },
      ]
    },
    {
      id: 'actions',
      label: 'Actions',
      items: [
        { type: 'action', label: 'HTTP Request', icon: Globe, description: 'Make an external API call' },
        { type: 'action', label: 'Send Email', icon: Mail, description: 'Send an email via SMTP' },
        { type: 'action', label: 'Database Query', icon: Database, description: 'Execute a SQL query' },
      ]
    },
    {
      id: 'ai',
      label: 'AI / Agents',
      items: [
        { type: 'action', label: 'AI Text Gen', icon: Bot, description: 'Generate text using LLMs' },
        { type: 'action', label: 'Agent Executor', icon: Cpu, description: 'Run an autonomous agent loop' },
        { type: 'action', label: 'Summarizer', icon: MessageSquare, description: 'Summarize text content' },
      ]
    },
    {
      id: 'logic',
      label: 'Logic',
      items: [
        { type: 'condition', label: 'Condition', icon: GitBranch, description: 'Branch based on rules (if/else)' },
        { type: 'switch', label: 'Switch', icon: Shuffle, description: 'Multi-path branching based on values' },
        { type: 'iterator', label: 'For Each', icon: ListOrdered, description: 'Iterate over a list of items' },
        { type: 'transform', label: 'Data Transform', icon: ArrowRightLeft, description: 'Map or transform JSON data' },
        { type: 'delay', label: 'Delay', icon: Timer, description: 'Wait for a duration' },
        { type: 'error_handler', label: 'Error Handler', icon: AlertTriangle, description: 'Catch errors from connected nodes' },
      ]
    },
    {
      id: 'flow_control',
      label: 'Flow Control',
      items: [
        { type: 'parallel', label: 'Parallel', icon: GitFork, description: 'Run branches concurrently' },
        { type: 'merge', label: 'Merge / Join', icon: Merge, description: 'Combine parallel branches' },
        { type: 'sub_workflow', label: 'Sub-Workflow', icon: Workflow, description: 'Call another workflow' },
        { type: 'while_loop', label: 'While Loop', icon: RefreshCw, description: 'Loop while condition is true' },
      ]
    },
    {
      id: 'data',
      label: 'Data',
      items: [
        { type: 'filter', label: 'Filter', icon: Filter, description: 'Filter array items by condition' },
        { type: 'aggregator', label: 'Aggregator', icon: Layers, description: 'Collect and combine results' },
        { type: 'set_variable', label: 'Set Variable', icon: Variable, description: 'Store a value in context' },
        { type: 'code', label: 'Code', icon: FileCode2, description: 'Run custom JS/TS code' },
        { type: 'cache', label: 'Cache', icon: Archive, description: 'Store/retrieve from cache' },
      ]
    },
    {
      id: 'integration',
      label: 'Integration',
      items: [
        { type: 'webhook_response', label: 'Webhook Response', icon: Reply, description: 'Send HTTP response to caller' },
        { type: 'notification', label: 'Notification', icon: Bell, description: 'Send alerts (email, Slack, etc.)' },
      ]
    },
    {
      id: 'advanced',
      label: 'Advanced',
      items: [
        { type: 'wait_event', label: 'Wait for Event', icon: Hourglass, description: 'Pause until external event' },
        { type: 'schedule_timer', label: 'Schedule Timer', icon: CalendarClock, description: 'Cron-based timer' },
        { type: 'approval', label: 'Human Approval', icon: UserCheck, description: 'Require manual approval' },
        { type: 'rate_limiter', label: 'Rate Limiter', icon: Gauge, description: 'Throttle execution speed' },
      ]
    }
  ];

  const filteredCategories = categories.map(cat => ({
      ...cat,
      items: cat.items.filter(item => item.label.toLowerCase().includes(searchQuery.toLowerCase()))
  })).filter(cat => cat.items.length > 0);

  return (
    <aside
      className={cn(
        'flex h-full w-64 flex-col border-r border-white/10 bg-slate-900/50 backdrop-blur-xl transition-all duration-300',
        !sidebarOpen && '-ml-64'
      )}
    >
      {/* Sidebar Header / Search */}
      <div className="p-4 border-b border-white/10">
          <div className="font-semibold text-slate-200 mb-3">Components</div>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
            <input 
                type="text"
                placeholder="Search nodes..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full rounded-md bg-slate-800 border border-white/5 py-2 pl-9 pr-3 text-sm text-slate-200 placeholder:text-slate-600 focus:outline-none focus:ring-1 focus:ring-blue-500/50 transition-all"
            />
          </div>
      </div>
      
      {/* Node List */}
      <div className="flex-1 overflow-y-auto overflow-x-hidden p-4 custom-scrollbar flex flex-col gap-4">
        {filteredCategories.map((cat) => (
            <div key={cat.id}>
                <button 
                    onClick={() => toggleCategory(cat.id)}
                    className="flex items-center gap-2 w-full text-left mb-2 group"
                >
                    {openCategories[cat.id] ? 
                        <ChevronDown className="h-3 w-3 text-slate-500 group-hover:text-slate-300" /> : 
                        <ChevronRight className="h-3 w-3 text-slate-500 group-hover:text-slate-300" />
                    }
                    <div className="text-xs uppercase tracking-wider text-slate-500 font-bold group-hover:text-slate-300 transition-colors">
                        {cat.label}
                    </div>
                </button>
                
                {openCategories[cat.id] && (
                    <div className="flex flex-col gap-2 pl-2 border-l border-white/5 ml-1.5">
                        {cat.items.map((item, idx) => (
                            <SidebarItem 
                                key={idx} 
                                type={item.type} 
                                label={item.label} 
                                icon={item.icon} 
                                description={item.description}
                            />
                        ))}
                    </div>
                )}
            </div>
        ))}

        {filteredCategories.length === 0 && (
            <div className="text-center py-8 text-slate-500 text-sm">
                No nodes found
            </div>
        )}
      </div>
    </aside>
  );
}
