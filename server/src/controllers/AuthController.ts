import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { User } from '../models';
import { config } from '../config';

/**
 * Helper: Returns a safe user object without sensitive fields (e.g. passwordHash).
 */
const toSafeUser = (user: User) => ({
  id: user.id,
  name: user.name,
  email: user.email,
  role: user.role,
  createdAt: user.createdAt,
});

export const register = async (req: Request, res: Response): Promise<void> => {
  try {
    const { name, email, password } = req.body;

    // Input validation
    if (!name || !email || !password) {
      res.status(400).json({ error: 'Name, email, and password are required', message: 'Name, email, and password are required' });
      return;
    }

    if (password.length < 6) {
      res.status(400).json({ error: 'Password must be at least 6 characters', message: 'Password must be at least 6 characters' });
      return;
    }

    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      res.status(400).json({ error: 'Email already exists', message: 'Email already exists' });
      return;
    }

    const passwordHash = await bcrypt.hash(password, 10);

    // Role is always forced to 'VIEWER' — prevents self-assign ADMIN
    const user = await User.create({
      name,
      email,
      passwordHash,
      role: 'VIEWER',
    });

    const token = jwt.sign(
      { id: user.id, name: user.name, email: user.email, role: user.role },
      config.jwtSecret,
      { expiresIn: '24h' }
    );

    res.status(201).json({ user: toSafeUser(user), token });
  } catch (error) {
    res.status(500).json({ error: 'Registration failed', message: 'Registration failed' });
  }
};

export const login = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      res.status(400).json({ error: 'Email and password are required', message: 'Email and password are required' });
      return;
    }

    const user = await User.findOne({ where: { email } });
    if (!user) {
      res.status(401).json({ error: 'Invalid credentials', message: 'Invalid credentials' });
      return;
    }

    const isValid = await bcrypt.compare(password, user.passwordHash);
    if (!isValid) {
      res.status(401).json({ error: 'Invalid credentials', message: 'Invalid credentials' });
      return;
    }

    const token = jwt.sign(
      { id: user.id, name: user.name, email: user.email, role: user.role },
      config.jwtSecret,
      { expiresIn: '24h' }
    );

    res.status(200).json({ user: toSafeUser(user), token });
  } catch (error) {
    res.status(500).json({ error: 'Login failed', message: 'Login failed' });
  }
};

export const getMe = async (req: Request, res: Response): Promise<void> => {
  if (req.user) {
    res.json(toSafeUser(req.user));
  } else {
    res.status(404).json({ error: 'User not found', message: 'User not found' });
  }
};
