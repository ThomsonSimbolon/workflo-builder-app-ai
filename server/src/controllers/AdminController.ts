
import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import { User, Workflow, WorkflowVersion, WorkflowExecution, AuditLog, sequelize } from '../models';
import { Op } from 'sequelize';

export const getDashboardStats = async (req: Request, res: Response) => {
  try {
    const [
      usersCount,
      workflowsCount,
      executionsCount,
      activeNodes
    ] = await Promise.all([
      User.count(),
      Workflow.count(),
      WorkflowExecution.count({
        where: {
          startedAt: {
            [Op.gte]: new Date(new Date().getTime() - 24 * 60 * 60 * 1000) // Last 24h
          }
        }
      }),
      // Mocking active nodes count for now as we don't have a real service registry
      Promise.resolve(5) 
    ]);

    // Calculate success rate (last 100 executions)
    const recentExecutions = await WorkflowExecution.findAll({
      limit: 100,
      order: [['createdAt', 'DESC']],
      attributes: ['status']
    });
    
    const successCount = recentExecutions.filter(e => e.status === 'COMPLETED').length;
    const successRate = recentExecutions.length > 0 
      ? (successCount / recentExecutions.length) * 100 
      : 100;

    // Calculate avg latency (last 100 completed executions)
    const completedExecutions = await WorkflowExecution.findAll({
        where: { status: 'COMPLETED' },
        limit: 100,
        order: [['createdAt', 'DESC']],
        attributes: ['startedAt', 'completedAt']
    });

    let totalLatency = 0;
    let count = 0;
    completedExecutions.forEach(exec => {
        if (exec.startedAt && exec.completedAt) {
            totalLatency += (new Date(exec.completedAt).getTime() - new Date(exec.startedAt).getTime());
            count++;
        }
    });
    const avgLatency = count > 0 ? Math.round(totalLatency / count) : 0;

    // Execution Status Distribution
    const statusDistribution = await WorkflowExecution.findAll({
      attributes: ['status', [sequelize.fn('COUNT', 'status'), 'count']],
      group: ['status'],
      raw: true
    });

    // Recent System Logs (Audit Logs)
    const recentLogs = await AuditLog.findAll({
        limit: 5,
        order: [['createdAt', 'DESC']],
        include: [{ model: User, as: 'actor', attributes: ['name'] }]
    });

    res.json({
        usersCount,
        workflowsCount,
        executionsCount24h: executionsCount,
        successRate: successRate.toFixed(1),
        avgLatencyMs: avgLatency,
        activeNodes,
        statusDistribution,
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

    // Prevent ADMIN from changing their own role
    if (req.user!.id === id) {
        res.status(403).json({ error: 'Cannot change your own role' });
        return;
    }

    // Validate role value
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

        // Audit Log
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
        // In a real system, we'd ping services. For now, we return checks.
        // DB Check
        let dbStatus = 'Healthy';
        let dbLatency = 0;
        const start = Date.now();
        try {
            await sequelize.authenticate();
            dbLatency = Date.now() - start;
        } catch (e) {
            dbStatus = 'Down';
        }

        // Redis Check (Simulated as we don't have direct redis client exposed easily here or it might be complex to import)
        // Assuming Redis is healthy if app is running for this MVP scope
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

    // Validate required fields
    if (!name || !email || !password) {
        res.status(400).json({ error: 'Name, email, and password are required' });
        return;
    }

    // Validate role
    const validRoles = ['ADMIN', 'EDITOR', 'EXECUTOR', 'VIEWER'];
    if (role && !validRoles.includes(role)) {
        res.status(400).json({ error: 'Invalid role value' });
        return;
    }

    // Check email uniqueness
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

        // Audit Log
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
