
import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import { User, Workflow, WorkflowVersion, WorkflowExecution, AuditLog, SystemSetting, Notification, sequelize } from '../models';
import { Op } from 'sequelize';

export const getDashboardStats = async (req: Request, res: Response) => {
  try {
    const now = new Date();
    const ms24h = 24 * 60 * 60 * 1000;

    // ── Core counts ──
    const [
      usersCount,
      workflowsCount,
      executionsCount24h,
      executionsCount48h
    ] = await Promise.all([
      User.count(),
      Workflow.count(),
      WorkflowExecution.count({
        where: { startedAt: { [Op.gte]: new Date(now.getTime() - ms24h) } }
      }),
      WorkflowExecution.count({
        where: { startedAt: { [Op.gte]: new Date(now.getTime() - 2 * ms24h) } }
      })
    ]);

    // ── Active Nodes: count nodes in all ACTIVE workflow version definitions ──
    const activeVersions = await WorkflowVersion.findAll({
      where: { status: 'ACTIVE' },
      attributes: ['definition']
    });
    let activeNodes = 0;
    activeVersions.forEach(v => {
      const def = v.definition as any;
      if (def && Array.isArray(def.nodes)) {
        activeNodes += def.nodes.length;
      }
    });

    // ── Success rate from last 100 executions ──
    const recentExecutions = await WorkflowExecution.findAll({
      limit: 100,
      order: [['createdAt', 'DESC']],
      attributes: ['status']
    });
    const successCount = recentExecutions.filter(e => e.status === 'COMPLETED').length;
    const successRate = recentExecutions.length > 0
      ? (successCount / recentExecutions.length) * 100
      : 100;

    // ── Avg latency ──
    const completedExecutions = await WorkflowExecution.findAll({
        where: { status: 'COMPLETED' },
        limit: 100,
        order: [['createdAt', 'DESC']],
        attributes: ['startedAt', 'completedAt']
    });
    let totalLatency = 0;
    let latencyCount = 0;
    completedExecutions.forEach(exec => {
        if (exec.startedAt && exec.completedAt) {
            totalLatency += (new Date(exec.completedAt).getTime() - new Date(exec.startedAt).getTime());
            latencyCount++;
        }
    });
    const avgLatency = latencyCount > 0 ? Math.round(totalLatency / latencyCount) : 0;

    // ── Status distribution (for bar chart) ──
    const statusDistribution = await WorkflowExecution.findAll({
      attributes: ['status', [sequelize.fn('COUNT', 'status'), 'count']],
      group: ['status'],
      raw: true
    });

    // ── Role distribution (for pie chart) ──
    const roleDistribution = await User.findAll({
      attributes: ['role', [sequelize.fn('COUNT', 'role'), 'count']],
      group: ['role'],
      raw: true
    }) as any[];

    // ── Execution trend: last 7 days grouped by day ──
    const sevenDaysAgo = new Date(now.getTime() - 7 * ms24h);
    const trendRaw = await WorkflowExecution.findAll({
      where: { createdAt: { [Op.gte]: sevenDaysAgo } },
      attributes: [
        [sequelize.fn('DATE', sequelize.col('createdAt')), 'date'],
        'status',
        [sequelize.fn('COUNT', '*'), 'count']
      ],
      group: [sequelize.fn('DATE', sequelize.col('createdAt')), 'status'],
      raw: true,
      order: [[sequelize.fn('DATE', sequelize.col('createdAt')), 'ASC']]
    }) as any[];

    // Build 7-day array with completed/failed counts
    const executionTrend: { date: string; day: string; completed: number; failed: number; total: number }[] = [];
    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now.getTime() - i * ms24h);
      const dateStr = d.toISOString().split('T')[0];
      const dayName = dayNames[d.getDay()];
      const dayData = trendRaw.filter((r: any) => r.date === dateStr);
      const completed = dayData.find((r: any) => r.status === 'COMPLETED')?.count || 0;
      const failed = dayData.find((r: any) => r.status === 'FAILED')?.count || 0;
      const total = dayData.reduce((sum: number, r: any) => sum + parseInt(r.count || 0), 0);
      executionTrend.push({ date: dateStr, day: dayName, completed: parseInt(completed), failed: parseInt(failed), total });
    }

    // ── Recent audit logs ──
    const recentLogs = await AuditLog.findAll({
        limit: 5,
        order: [['createdAt', 'DESC']],
        include: [{ model: User, as: 'actor', attributes: ['name'] }]
    });

    res.json({
        usersCount,
        workflowsCount,
        executionsCount24h,
        executionsCount48h,
        successRate: parseFloat(successRate.toFixed(1)),
        avgLatencyMs: avgLatency,
        activeNodes,
        statusDistribution,
        roleDistribution,
        executionTrend,
        recentLogs
    });

  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch dashboard stats', details: error });
  }
};


export const getUsers = async (req: Request, res: Response) => {
    try {
        const { page = 1, limit = 10, search = '' } = req.query;
        const offset = (Number(page) - 1) * Number(limit);
        
        const where: any = {};
        if (search) {
            where[Op.or] = [
                { name: { [Op.like]: `%${search}%` } },
                { email: { [Op.like]: `%${search}%` } }
            ];
        }

        const { count, rows } = await User.findAndCountAll({
            where,
            limit: Number(limit),
            offset,
            order: [['createdAt', 'DESC']],
            attributes: { exclude: ['passwordHash'] }
        });

        res.json({
            users: rows,
            total: count,
            page: Number(page),
            totalPages: Math.ceil(count / Number(limit))
        });
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch users', details: error });
    }
};

export const updateUserRole = async (req: Request, res: Response) => {
    const { id } = req.params;
    const { role } = req.body;

    if (req.user!.id === id) {
        res.status(403).json({ error: 'Cannot change your own role' });
        return;
    }

    const validRoles = ['ADMIN', 'EDITOR', 'EXECUTOR', 'VIEWER'];
    if (!validRoles.includes(role)) {
        res.status(400).json({ error: 'Invalid role value' });
        return;
    }

    const t = await sequelize.transaction();
    try {
        const user = await User.findByPk(id as string, { transaction: t });
        if (!user) {
            await t.rollback();
            res.status(404).json({ error: 'User not found' });
            return;
        }

        const oldRole = user.role;
        user.role = role;
        await user.save({ transaction: t });

        await AuditLog.create({
            actorId: req.user!.id,
            action: 'UPDATE_USER_ROLE',
            entityType: 'User',
            entityId: user.id,
            changes: { oldRole, newRole: role },
        }, { transaction: t });

        await t.commit();
        res.json({ message: 'User role updated', user });
    } catch (error) {
        await t.rollback();
        res.status(500).json({ error: 'Failed to update user role', details: error });
    }
};

export const getWorkflows = async (req: Request, res: Response) => {
    try {
        const workflows = await Workflow.findAll({
            attributes: {
                include: [
                    [
                        sequelize.literal(`(
                            SELECT COUNT(*)
                            FROM workflow_executions AS ex
                            WHERE ex.workflowId = Workflow.id
                        )`),
                        'executionsCount'
                    ],
                    [
                        sequelize.literal(`(
                            SELECT MAX(startedAt)
                            FROM workflow_executions AS ex
                            WHERE ex.workflowId = Workflow.id
                        )`),
                        'lastExecutedAt'
                    ]
                ]
            },
            include: [
                { model: User, as: 'owner', attributes: ['id', 'name', 'email'] },
                { model: WorkflowVersion, as: 'activeVersion', attributes: ['versionNumber', 'status'] }
            ],
            order: [['updatedAt', 'DESC']]
        });
        
        res.json(workflows);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch workflows', details: error });
    }
};

export const getAuditLogs = async (req: Request, res: Response) => {
    try {
        const { page = 1, limit = 20 } = req.query;
        const offset = (Number(page) - 1) * Number(limit);

        const { count, rows } = await AuditLog.findAndCountAll({
            include: [
                { model: User, as: 'actor', attributes: ['id', 'name', 'email'] }
            ],
            limit: Number(limit),
            offset,
            order: [['createdAt', 'DESC']]
        });

        res.json({
            logs: rows,
            total: count,
            page: Number(page),
            totalPages: Math.ceil(count / Number(limit))
        });
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch audit logs', details: error });
    }
};

export const getSystemHealth = async (req: Request, res: Response) => {
    try {
        let dbStatus = 'Healthy';
        let dbLatency = 0;
        const start = Date.now();
        try {
            await sequelize.authenticate();
            dbLatency = Date.now() - start;
        } catch (e) {
            dbStatus = 'Down';
        }

        const redisStatus = 'Healthy';
        const redisLatency = 5; 

        res.json({
            services: [
                { name: 'API Gateway', status: 'Healthy', latency: '10ms', type: 'API' },
                { name: 'Primary Database', status: dbStatus, latency: `${dbLatency}ms`, type: 'Database' },
                { name: 'Redis Cache', status: redisStatus, latency: `${redisLatency}ms`, type: 'Cache' },
                { name: 'Worker Cluster', status: 'Healthy', latency: '45ms', type: 'Worker' }
            ]
        });
    } catch (error) {
        res.status(500).json({ error: 'Failed to check system health', details: error });
    }
};

export const inviteUser = async (req: Request, res: Response) => {
    const { name, email, password, role } = req.body;

    if (!name || !email || !password) {
        res.status(400).json({ error: 'Name, email, and password are required' });
        return;
    }

    const validRoles = ['ADMIN', 'EDITOR', 'EXECUTOR', 'VIEWER'];
    if (role && !validRoles.includes(role)) {
        res.status(400).json({ error: 'Invalid role value' });
        return;
    }

    const existing = await User.findOne({ where: { email } });
    if (existing) {
        res.status(409).json({ error: 'A user with this email already exists' });
        return;
    }

    const t = await sequelize.transaction();
    try {
        const passwordHash = await bcrypt.hash(password, 10);

        const user = await User.create({
            name,
            email,
            passwordHash,
            role: role || 'VIEWER',
        }, { transaction: t });

        await AuditLog.create({
            actorId: req.user!.id,
            action: 'INVITE_USER',
            entityType: 'User',
            entityId: user.id,
            changes: { name, email, role: role || 'VIEWER' },
        }, { transaction: t });

        await t.commit();
        res.status(201).json({ message: 'User created successfully', user: { id: user.id, name: user.name, email: user.email, role: user.role } });
    } catch (error) {
        await t.rollback();
        res.status(500).json({ error: 'Failed to create user', details: error });
    }
};

// ==================== DELETE USER ====================

export const deleteUser = async (req: Request, res: Response) => {
    const { id } = req.params;

    if (req.user!.id === id) {
        res.status(403).json({ error: 'Cannot delete your own account' });
        return;
    }

    const t = await sequelize.transaction();
    try {
        const user = await User.findByPk(id as string, { transaction: t });
        if (!user) {
            await t.rollback();
            res.status(404).json({ error: 'User not found' });
            return;
        }

        const deletedUserInfo = { name: user.name, email: user.email, role: user.role };

        await user.destroy({ transaction: t });

        await AuditLog.create({
            actorId: req.user!.id,
            action: 'DELETE_USER',
            entityType: 'User',
            entityId: id as string,
            changes: deletedUserInfo,
        }, { transaction: t });

        await t.commit();
        res.json({ message: 'User deleted successfully' });
    } catch (error) {
        await t.rollback();
        res.status(500).json({ error: 'Failed to delete user', details: error });
    }
};

// ==================== SETTINGS ====================

export const getSettings = async (req: Request, res: Response) => {
    try {
        const settings = await SystemSetting.findAll();
        const result: Record<string, any> = {};
        settings.forEach(s => {
            result[s.key] = s.value;
        });
        res.json(result);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch settings', details: error });
    }
};

export const updateSettings = async (req: Request, res: Response) => {
    const updates = req.body;

    if (!updates || typeof updates !== 'object' || Object.keys(updates).length === 0) {
        res.status(400).json({ error: 'No settings provided' });
        return;
    }

    const t = await sequelize.transaction();
    try {
        const changes: Record<string, any> = {};

        for (const [key, value] of Object.entries(updates)) {
            const [setting, created] = await SystemSetting.findOrCreate({
                where: { key },
                defaults: { key, value, updatedBy: req.user!.id },
                transaction: t,
            });

            if (!created) {
                changes[key] = { old: setting.value, new: value };
                setting.value = value;
                setting.updatedBy = req.user!.id;
                await setting.save({ transaction: t });
            } else {
                changes[key] = { old: null, new: value };
            }
        }

        await AuditLog.create({
            actorId: req.user!.id,
            action: 'UPDATE_SETTINGS',
            entityType: 'SystemSetting',
            entityId: 'global',
            changes,
        }, { transaction: t });

        await t.commit();
        res.json({ message: 'Settings updated successfully' });
    } catch (error) {
        await t.rollback();
        res.status(500).json({ error: 'Failed to update settings', details: error });
    }
};

// ==================== NOTIFICATIONS ====================

export const getNotifications = async (req: Request, res: Response) => {
    try {
        const { page = 1, limit = 20 } = req.query;
        const offset = (Number(page) - 1) * Number(limit);

        const { count, rows } = await Notification.findAndCountAll({
            where: {
                [Op.or]: [
                    { userId: null },
                    { userId: req.user!.id },
                ],
            },
            limit: Number(limit),
            offset,
            order: [['createdAt', 'DESC']],
        });

        // Count unread across all pages, not just current page
        const unreadCount = await Notification.count({
            where: {
                read: false,
                [Op.or]: [
                    { userId: null },
                    { userId: req.user!.id },
                ],
            },
        });

        res.json({
            notifications: rows,
            total: count,
            unreadCount,
            page: Number(page),
            totalPages: Math.ceil(count / Number(limit)),
        });
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch notifications', details: error });
    }
};

export const createNotification = async (req: Request, res: Response) => {
    const { title, message, type, userId } = req.body;

    if (!title || !message) {
        res.status(400).json({ error: 'Title and message are required' });
        return;
    }

    const validTypes = ['success', 'warning', 'error', 'info'];
    if (type && !validTypes.includes(type)) {
        res.status(400).json({ error: 'Invalid notification type' });
        return;
    }

    try {
        const notification = await Notification.create({
            title,
            message,
            type: type || 'info',
            userId: userId || null,
        });

        res.status(201).json({ message: 'Notification created', notification });
    } catch (error) {
        res.status(500).json({ error: 'Failed to create notification', details: error });
    }
};

export const markNotificationRead = async (req: Request, res: Response) => {
    const { id } = req.params;

    try {
        const notification = await Notification.findByPk(id as string);
        if (!notification) {
            res.status(404).json({ error: 'Notification not found' });
            return;
        }

        notification.read = true;
        await notification.save();

        res.json({ message: 'Notification marked as read' });
    } catch (error) {
        res.status(500).json({ error: 'Failed to update notification', details: error });
    }
};

export const markAllNotificationsRead = async (req: Request, res: Response) => {
    try {
        await Notification.update(
            { read: true },
            {
                where: {
                    read: false,
                    [Op.or]: [
                        { userId: null },
                        { userId: req.user!.id },
                    ],
                },
            }
        );

        res.json({ message: 'All notifications marked as read' });
    } catch (error) {
        res.status(500).json({ error: 'Failed to mark notifications as read', details: error });
    }
};

export const deleteNotification = async (req: Request, res: Response) => {
    const { id } = req.params;

    try {
        const notification = await Notification.findByPk(id as string);
        if (!notification) {
            res.status(404).json({ error: 'Notification not found' });
            return;
        }

        await notification.destroy();
        res.json({ message: 'Notification deleted' });
    } catch (error) {
        res.status(500).json({ error: 'Failed to delete notification', details: error });
    }
};

// ==================== WORKFLOW ACTIONS ====================

export const getWorkflowDetails = async (req: Request, res: Response) => {
    const { id } = req.params;

    try {
        const workflow = await Workflow.findByPk(id as string, {
            include: [
                { model: User, as: 'owner', attributes: ['id', 'name', 'email'] },
                { model: WorkflowVersion, as: 'activeVersion' },
            ],
        });

        if (!workflow) {
            res.status(404).json({ error: 'Workflow not found' });
            return;
        }

        // Get all versions
        const versions = await WorkflowVersion.findAll({
            where: { workflowId: id },
            order: [['versionNumber', 'DESC']],
            attributes: ['id', 'versionNumber', 'status', 'publishedAt', 'createdAt'],
        });

        // Get execution stats
        const [totalExecutions, successCount, failedCount] = await Promise.all([
            WorkflowExecution.count({ where: { workflowId: id } }),
            WorkflowExecution.count({ where: { workflowId: id, status: 'COMPLETED' } }),
            WorkflowExecution.count({ where: { workflowId: id, status: 'FAILED' } }),
        ]);

        // Get node/edge count from active version definition
        const definition = workflow.activeVersion?.definition as any;
        const nodeCount = definition?.nodes?.length || 0;
        const edgeCount = definition?.edges?.length || 0;

        res.json({
            ...workflow.toJSON(),
            versions,
            stats: {
                totalExecutions,
                successCount,
                failedCount,
                successRate: totalExecutions > 0 ? ((successCount / totalExecutions) * 100).toFixed(1) : '0.0',
                nodeCount,
                edgeCount,
            },
        });
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch workflow details', details: error });
    }
};

export const getWorkflowExecutions = async (req: Request, res: Response) => {
    const { id } = req.params;
    const { page = 1, limit = 10 } = req.query;
    const offset = (Number(page) - 1) * Number(limit);

    try {
        const workflow = await Workflow.findByPk(id as string);
        if (!workflow) {
            res.status(404).json({ error: 'Workflow not found' });
            return;
        }

        const { count, rows } = await WorkflowExecution.findAndCountAll({
            where: { workflowId: id },
            limit: Number(limit),
            offset,
            order: [['createdAt', 'DESC']],
            attributes: ['id', 'status', 'triggerType', 'startedAt', 'completedAt', 'createdAt'],
        });

        res.json({
            executions: rows,
            total: count,
            page: Number(page),
            totalPages: Math.ceil(count / Number(limit)),
        });
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch executions', details: error });
    }
};

export const toggleWorkflowStatus = async (req: Request, res: Response) => {
    const { id } = req.params;

    const t = await sequelize.transaction();
    try {
        const workflow = await Workflow.findByPk(id as string, {
            include: [{ model: WorkflowVersion, as: 'activeVersion' }],
            transaction: t,
        });

        if (!workflow) {
            await t.rollback();
            res.status(404).json({ error: 'Workflow not found' });
            return;
        }

        if (!workflow.activeVersion) {
            await t.rollback();
            res.status(400).json({ error: 'Workflow has no active version to toggle' });
            return;
        }

        const currentStatus = workflow.activeVersion.status;
        const newStatus = currentStatus === 'ACTIVE' ? 'DEPRECATED' : 'ACTIVE';

        await WorkflowVersion.update(
            { status: newStatus },
            { where: { id: workflow.activeVersion.id }, transaction: t }
        );

        await AuditLog.create({
            actorId: req.user!.id,
            action: newStatus === 'DEPRECATED' ? 'PAUSE_WORKFLOW' : 'UNPAUSE_WORKFLOW',
            entityType: 'Workflow',
            entityId: id as string,
            changes: { workflowName: workflow.name, oldStatus: currentStatus, newStatus },
        }, { transaction: t });

        await t.commit();
        res.json({ message: `Workflow ${newStatus === 'DEPRECATED' ? 'paused' : 'activated'} successfully`, newStatus });
    } catch (error) {
        await t.rollback();
        res.status(500).json({ error: 'Failed to toggle workflow status', details: error });
    }
};

export const deleteWorkflow = async (req: Request, res: Response) => {
    const { id } = req.params;

    const t = await sequelize.transaction();
    try {
        const workflow = await Workflow.findByPk(id as string, {
            include: [{ model: User, as: 'owner', attributes: ['name', 'email'] }],
            transaction: t,
        });

        if (!workflow) {
            await t.rollback();
            res.status(404).json({ error: 'Workflow not found' });
            return;
        }

        const deletedInfo = {
            name: workflow.name,
            owner: (workflow as any).owner?.name || 'Unknown',
            description: workflow.description,
        };

        // Delete related records first
        await WorkflowExecution.destroy({ where: { workflowId: id }, transaction: t });
        await WorkflowVersion.destroy({ where: { workflowId: id }, transaction: t });
        await workflow.destroy({ transaction: t });

        await AuditLog.create({
            actorId: req.user!.id,
            action: 'DELETE_WORKFLOW',
            entityType: 'Workflow',
            entityId: id as string,
            changes: deletedInfo,
        }, { transaction: t });

        await t.commit();
        res.json({ message: 'Workflow deleted successfully' });
    } catch (error) {
        await t.rollback();
        res.status(500).json({ error: 'Failed to delete workflow', details: error });
    }
};
