export interface WorkflowTemplate {
  id: string;
  name: string;
  category: 'Automation' | 'E-Commerce' | 'DevOps' | 'AI Integration';
  description: string;
  nodes: any[];
  edges: any[];
}

export const WORKFLOW_TEMPLATES: WorkflowTemplate[] = [
  {
    id: 'lead-webhook-slack',
    name: 'Webhook Lead Capture to Slack Alert',
    category: 'Automation',
    description: 'Ingest inbound lead webhooks, format user details, and send instantaneous alerts to Slack.',
    nodes: [
      {
        id: 'trig-webhook',
        type: 'trigger',
        position: { x: 100, y: 150 },
        data: { label: 'Inbound Webhook' },
      },
      {
        id: 'trans-lead',
        type: 'transform',
        position: { x: 380, y: 150 },
        data: { label: 'Format Lead Data' },
      },
      {
        id: 'notif-slack',
        type: 'notification',
        position: { x: 660, y: 150 },
        data: { label: 'Send Slack Notification' },
      },
    ],
    edges: [
      { id: 'e1-2', source: 'trig-webhook', target: 'trans-lead', animated: true, type: 'custom' },
      { id: 'e2-3', source: 'trans-lead', target: 'notif-slack', animated: true, type: 'custom' },
    ],
  },
  {
    id: 'order-fulfillment-pdf',
    name: 'E-Commerce Order Check & Invoice PDF',
    category: 'E-Commerce',
    description: 'Validate inventory stock for paid orders, generate automated invoice PDF, and update database.',
    nodes: [
      {
        id: 'trig-order',
        type: 'trigger',
        position: { x: 100, y: 120 },
        data: { label: 'Order Paid Event' },
      },
      {
        id: 'cond-stock',
        type: 'condition',
        position: { x: 380, y: 120 },
        data: { label: 'Stock > 0 Check' },
      },
      {
        id: 'act-invoice',
        type: 'action',
        position: { x: 660, y: 60 },
        data: { label: 'Generate PDF Invoice' },
      },
      {
        id: 'act-backorder',
        type: 'action',
        position: { x: 660, y: 220 },
        data: { label: 'Flag Backorder Alert' },
      },
    ],
    edges: [
      { id: 'e1', source: 'trig-order', target: 'cond-stock', animated: true, type: 'custom' },
      { id: 'e2', source: 'cond-stock', target: 'act-invoice', sourceHandle: 'true', animated: true, type: 'custom' },
      { id: 'e3', source: 'cond-stock', target: 'act-backorder', sourceHandle: 'false', animated: true, type: 'custom' },
    ],
  },
  {
    id: 'nightly-db-backup',
    name: 'Scheduled Database Backup & S3 Upload',
    category: 'DevOps',
    description: 'Automated nightly database export dump, gzip compression, and secure S3 bucket sync.',
    nodes: [
      {
        id: 'trig-cron',
        type: 'schedule_timer',
        position: { x: 100, y: 150 },
        data: { label: 'Cron: Daily at 00:00' },
      },
      {
        id: 'act-dump',
        type: 'action',
        position: { x: 380, y: 150 },
        data: { label: 'Export Gzip DB Dump' },
      },
      {
        id: 'act-s3',
        type: 'action',
        position: { x: 660, y: 150 },
        data: { label: 'Upload to Amazon S3' },
      },
    ],
    edges: [
      { id: 'e1', source: 'trig-cron', target: 'act-dump', animated: true, type: 'custom' },
      { id: 'e2', source: 'act-dump', target: 'act-s3', animated: true, type: 'custom' },
    ],
  },
];
