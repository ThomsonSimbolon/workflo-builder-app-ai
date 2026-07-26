import { Request, Response } from 'express';
import { Credential, User } from '../models';
import { encrypt, decrypt } from '../utils/encryption';

/**
 * Get all credentials for the current user
 * Returns masked values for security (never plaintext value)
 */
export const getCredentials = async (req: Request, res: Response) => {
  try {
    const ownerId = req.user!.id;
    const isGlobal = req.user!.role === 'ADMIN';

    const whereClause = isGlobal
      ? {}
      : { ownerId };

    const credentials = await Credential.findAll({
      where: whereClause,
      include: [{ model: User, as: 'owner', attributes: ['id', 'name', 'email'] }],
      order: [['createdAt', 'DESC']],
    });

    const safeList = credentials.map((cred) => ({
      id: cred.id,
      name: cred.name,
      key: cred.key,
      scope: cred.scope,
      maskedValue: '••••••••••••••••',
      owner: cred.owner,
      createdAt: cred.createdAt,
      updatedAt: cred.updatedAt,
    }));

    res.json({
      success: true,
      credentials: safeList,
    });
  } catch (error: any) {
    console.error('Get credentials error:', error);
    res.status(500).json({
      success: false,
      error: { code: 'FETCH_CREDENTIALS_FAILED', message: error.message || 'Failed to fetch credentials' },
    });
  }
};

/**
 * Create a new credential with AES-256-GCM encryption
 */
export const createCredential = async (req: Request, res: Response) => {
  try {
    const { name, key, value, scope } = req.body;

    if (!name || !key || !value) {
      res.status(400).json({
        success: false,
        error: { code: 'VALIDATION_ERROR', message: 'Name, key, and value are required' },
      });
      return;
    }

    const cleanKey = key.toUpperCase().trim().replace(/[^A-Z0-9_]/g, '_');
    const ownerId = req.user!.id;

    // Encrypt the value
    const { encryptedValue, iv, authTag } = encrypt(value);

    const credential = await Credential.create({
      name: name.trim(),
      key: cleanKey,
      encryptedValue,
      iv,
      authTag,
      ownerId,
      scope: scope === 'GLOBAL' && req.user!.role === 'ADMIN' ? 'GLOBAL' : 'USER',
    });

    res.status(201).json({
      success: true,
      credential: {
        id: credential.id,
        name: credential.name,
        key: credential.key,
        scope: credential.scope,
        maskedValue: '••••••••••••••••',
        createdAt: credential.createdAt,
      },
    });
  } catch (error: any) {
    console.error('Create credential error:', error);
    if (error.name === 'SequelizeUniqueConstraintError') {
      res.status(409).json({
        success: false,
        error: { code: 'CONFLICT', message: 'A credential with this key name already exists' },
      });
      return;
    }
    res.status(500).json({
      success: false,
      error: { code: 'CREATE_CREDENTIAL_FAILED', message: error.message || 'Failed to create credential' },
    });
  }
};

/**
 * Delete a credential
 */
export const deleteCredential = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const ownerId = req.user!.id;

    const credential = await Credential.findByPk(id as string);
    if (!credential) {
      res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: 'Credential not found' },
      });
      return;
    }

    if (credential.ownerId !== ownerId && req.user!.role !== 'ADMIN') {
      res.status(403).json({
        success: false,
        error: { code: 'FORBIDDEN', message: 'Access denied' },
      });
      return;
    }

    await credential.destroy();

    res.json({
      success: true,
      message: 'Credential deleted successfully',
    });
  } catch (error: any) {
    console.error('Delete credential error:', error);
    res.status(500).json({
      success: false,
      error: { code: 'DELETE_CREDENTIAL_FAILED', message: error.message || 'Failed to delete credential' },
    });
  }
};
