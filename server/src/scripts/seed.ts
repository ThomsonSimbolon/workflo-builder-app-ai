import bcrypt from 'bcryptjs';
import {
  sequelize,
  User,
  Workflow,
  WorkflowVersion,
  WorkflowExecution,
  WorkflowExecutionStep,
  SystemSetting,
  Notification,
  AuditLog,
} from '../models';

const seedDatabase = async () => {
  console.log('🌱 Starting Comprehensive Database Seeding...');

  try {
    // Authenticate database
    await sequelize.authenticate();
    console.log('✅ Database connected.');

    // 1. Seed Users for All 4 Roles
    const passwordHash = await bcrypt.hash('password123', 10);

    const [adminUser] = await User.findOrCreate({
      where: { email: 'admin@example.com' },
      defaults: {
        name: 'System Administrator',
        email: 'admin@example.com',
        passwordHash,
        role: 'ADMIN',
      },
    });
    console.log('✅ Role ADMIN ready: admin@example.com');

    const [editorUser] = await User.findOrCreate({
      where: { email: 'editor@example.com' },
      defaults: {
        name: 'Workflow Architect',
        email: 'editor@example.com',
        passwordHash,
        role: 'EDITOR',
      },
    });
    console.log('✅ Role EDITOR ready: editor@example.com');

    const [executorUser] = await User.findOrCreate({
      where: { email: 'executor@example.com' },
      defaults: {
        name: 'Operations Specialist',
        email: 'executor@example.com',
        passwordHash,
        role: 'EXECUTOR',
      },
    });
    console.log('✅ Role EXECUTOR ready: executor@example.com');

    const [viewerUser] = await User.findOrCreate({
      where: { email: 'viewer@example.com' },
      defaults: {
        name: 'Quality Auditor',
        email: 'viewer@example.com',
        passwordHash,
        role: 'VIEWER',
      },
    });
    console.log('✅ Role VIEWER ready: viewer@example.com');

    // 2. Seed System Settings
    const settingsData = [
      { key: 'maintenanceMode', value: false },
      { key: 'debugLogging', value: true },
      { key: 'maxConcurrentExecutions', value: 10 },
      { key: 'smtpConfig', value: { host: 'smtp.gmail.com', port: 587, enabled: true } },
    ];

    for (const item of settingsData) {
      await SystemSetting.findOrCreate({
        where: { key: item.key },
        defaults: {
          key: item.key,
          value: item.value,
          updatedBy: adminUser.id,
        },
      });
    }
    console.log('✅ System Settings seeded.');

    // 3. Seed Sample Workflows & Versions

    // Workflow 1: Lead Onboarding (ADMIN)
    let workflow1 = await Workflow.findOne({ where: { name: 'Lead Onboarding & CRM Sync' } });
    if (!workflow1) {
      workflow1 = await Workflow.create({
        name: 'Lead Onboarding & CRM Sync',
        description: 'Automated workflow to ingest lead webhooks, sanitize data, and notify sales team.',
        ownerId: adminUser.id,
      });

      const version1 = await WorkflowVersion.create({
        workflowId: workflow1.id,
        versionNumber: 1,
        status: 'ACTIVE',
        definition: {
          nodes: [
            {
              id: 'trigger-1',
              type: 'trigger',
              position: { x: 100, y: 150 },
              data: { label: 'Webhook: New Lead', config: { path: '/leads' } },
            },
            {
              id: 'action-1',
              type: 'transform',
              position: { x: 350, y: 150 },
              data: { label: 'Sanitize Payload', config: { format: 'json' } },
            },
            {
              id: 'delay-1',
              type: 'delay',
              position: { x: 600, y: 150 },
              data: { label: 'Wait 5 Minutes', config: { durationMs: 300000 } },
            },
            {
              id: 'notify-1',
              type: 'notification',
              position: { x: 850, y: 150 },
              data: { label: 'Send Slack Notification', config: { channel: '#sales-leads' } },
            },
          ],
          edges: [
            { id: 'e1-2', source: 'trigger-1', target: 'action-1' },
            { id: 'e2-3', source: 'action-1', target: 'delay-1' },
            { id: 'e3-4', source: 'delay-1', target: 'notify-1' },
          ],
        },
      });

      await workflow1.update({ activeVersionId: version1.id });
      console.log('✅ Workflow 1 (Lead Onboarding) created & published.');
    }

    // Workflow 2: Order Processing (EDITOR)
    let workflow2 = await Workflow.findOne({ where: { name: 'E-Commerce Order Processing' } });
    if (!workflow2) {
      workflow2 = await Workflow.create({
        name: 'E-Commerce Order Processing',
        description: 'Process paid orders, verify inventory stock, and issue customer invoice.',
        ownerId: editorUser.id,
      });

      const version2 = await WorkflowVersion.create({
        workflowId: workflow2.id,
        versionNumber: 1,
        status: 'ACTIVE',
        definition: {
          nodes: [
            {
              id: 'trig-1',
              type: 'trigger',
              position: { x: 100, y: 100 },
              data: { label: 'Order Paid Event', config: { topic: 'orders.paid' } },
            },
            {
              id: 'cond-1',
              type: 'condition',
              position: { x: 350, y: 100 },
              data: { label: 'Check Stock > 0', config: { field: 'stock', op: 'gt', val: 0 } },
            },
            {
              id: 'act-1',
              type: 'action',
              position: { x: 600, y: 100 },
              data: { label: 'Generate Invoice PDF', config: { template: 'standard_invoice' } },
            },
          ],
          edges: [
            { id: 'edge-1', source: 'trig-1', target: 'cond-1' },
            { id: 'edge-2', source: 'cond-1', target: 'act-1' },
          ],
        },
      });

      await workflow2.update({ activeVersionId: version2.id });
      console.log('✅ Workflow 2 (Order Processing) created & published.');
    }

    // Workflow 3: Draft Backup Job (EDITOR)
    let workflow3 = await Workflow.findOne({ where: { name: 'Scheduled Database Backup' } });
    if (!workflow3) {
      workflow3 = await Workflow.create({
        name: 'Scheduled Database Backup',
        description: 'Nightly database backup and S3 upload task.',
        ownerId: editorUser.id,
      });

      await WorkflowVersion.create({
        workflowId: workflow3.id,
        versionNumber: 1,
        status: 'DRAFT',
        definition: {
          nodes: [
            {
              id: 'sched-1',
              type: 'trigger',
              position: { x: 100, y: 200 },
              data: { label: 'Cron: 00:00 Daily', config: { cron: '0 0 * * *' } },
            },
            {
              id: 'act-dump',
              type: 'action',
              position: { x: 350, y: 200 },
              data: { label: 'Export Database Dump', config: { gzip: true } },
            },
          ],
          edges: [{ id: 'e-b1', source: 'sched-1', target: 'act-dump' }],
        },
      });
      console.log('✅ Workflow 3 (Draft Backup Job) created.');
    }

    // 4. Seed Executions & Execution Steps
    if (workflow1 && workflow1.activeVersionId) {
      const execCount = await WorkflowExecution.count({ where: { workflowId: workflow1.id } });
      if (execCount === 0) {
        // Successful execution
        const execCompleted = await WorkflowExecution.create({
          workflowId: workflow1.id,
          workflowVersionId: workflow1.activeVersionId,
          triggerType: 'WEBHOOK',
          status: 'COMPLETED',
          context: { leadId: 'lead_9921', email: 'prospect@acme.com', source: 'landing_page' },
          startedAt: new Date(Date.now() - 3600000),
          completedAt: new Date(Date.now() - 3300000),
        });

        await WorkflowExecutionStep.create({
          executionId: execCompleted.id,
          nodeId: 'trigger-1',
          status: 'COMPLETED',
          input: { path: '/leads' },
          output: { leadId: 'lead_9921' },
          error: null,
          startedAt: new Date(Date.now() - 3600000),
          completedAt: new Date(Date.now() - 3590000),
        });

        await WorkflowExecutionStep.create({
          executionId: execCompleted.id,
          nodeId: 'action-1',
          status: 'COMPLETED',
          input: { leadId: 'lead_9921' },
          output: { sanitized: true },
          error: null,
          startedAt: new Date(Date.now() - 3590000),
          completedAt: new Date(Date.now() - 3580000),
        });

        // Running execution
        await WorkflowExecution.create({
          workflowId: workflow1.id,
          workflowVersionId: workflow1.activeVersionId,
          triggerType: 'MANUAL',
          status: 'RUNNING',
          context: { manualTriggerBy: executorUser.id, testRun: true },
          startedAt: new Date(Date.now() - 60000),
        });

        console.log('✅ Sample Executions for Workflow 1 seeded.');
      }
    }

    if (workflow2 && workflow2.activeVersionId) {
      const execCount = await WorkflowExecution.count({ where: { workflowId: workflow2.id } });
      if (execCount === 0) {
        // Failed execution
        const execFailed = await WorkflowExecution.create({
          workflowId: workflow2.id,
          workflowVersionId: workflow2.activeVersionId,
          triggerType: 'SCHEDULE',
          status: 'FAILED',
          context: { orderId: 'ord_7712', amount: 150000 },
          startedAt: new Date(Date.now() - 7200000),
          completedAt: new Date(Date.now() - 7150000),
        });

        await WorkflowExecutionStep.create({
          executionId: execFailed.id,
          nodeId: 'act-1',
          status: 'FAILED',
          input: { orderId: 'ord_7712' },
          output: null,
          error: 'Connection timeout while generating invoice PDF service',
          startedAt: new Date(Date.now() - 7180000),
          completedAt: new Date(Date.now() - 7150000),
        });

        console.log('✅ Sample Failed Execution for Workflow 2 seeded.');
      }
    }

    // 5. Seed Notifications for Users
    const notifications = [
      {
        title: 'Selamat datang di Workflow Builder',
        message: 'Akun Administrator Anda telah berhasil dikonfigurasi.',
        type: 'info' as const,
        userId: adminUser.id,
      },
      {
        title: 'Workflow Dipublikasikan',
        message: 'Workflow "E-Commerce Order Processing" berhasil dipublikasikan ke versi v1.',
        type: 'success' as const,
        userId: editorUser.id,
      },
      {
        title: 'Eksekusi Gagal Diperhatikan',
        message: 'Eksekusi order #ord_7712 mengalami kegagalan pada langkah invoice.',
        type: 'warning' as const,
        userId: executorUser.id,
      },
      {
        title: 'Akses Pengamat Aktif',
        message: 'Anda saat ini memiliki hak akses Read-Only untuk memantau aktivitas workflow.',
        type: 'info' as const,
        userId: viewerUser.id,
      },
    ];

    for (const notif of notifications) {
      await Notification.findOrCreate({
        where: { userId: notif.userId, title: notif.title },
        defaults: notif,
      });
    }
    console.log('✅ Notifications for all roles seeded.');

    // 6. Seed Audit Logs
    const auditEntries = [
      {
        actorId: adminUser.id,
        action: 'SYSTEM_INIT',
        entityType: 'System',
        entityId: 'sys-root',
        changes: { note: 'Initial database schema and seeds setup' },
      },
      {
        actorId: editorUser.id,
        action: 'CREATE_WORKFLOW',
        entityType: 'Workflow',
        entityId: workflow2?.id || 'wf-sample-2',
        changes: { name: 'E-Commerce Order Processing', owner: 'editor@example.com' },
      },
      {
        actorId: executorUser.id,
        action: 'TRIGGER_WORKFLOW',
        entityType: 'WorkflowExecution',
        entityId: 'exec-manual-1',
        changes: { triggerType: 'MANUAL', executor: 'executor@example.com' },
      },
    ];

    for (const entry of auditEntries) {
      await AuditLog.findOrCreate({
        where: { actorId: entry.actorId, action: entry.action },
        defaults: entry,
      });
    }
    console.log('✅ Audit logs seeded.');

    console.log('\n🎉 Comprehensive Seeding completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding failed with error:', error);
    process.exit(1);
  }
};

seedDatabase();
