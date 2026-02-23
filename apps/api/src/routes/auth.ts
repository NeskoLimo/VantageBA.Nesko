import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { prisma } from '../lib/prisma';
import { signToken } from '../lib/jwt';
import { authenticate, AuthRequest } from '../middleware/authenticate';

const router = Router();

const registerSchema = z.object({
  name:     z.string().min(2).max(100),
  email:    z.string().email(),
  password: z.string().min(8).max(128),
});

const loginSchema = z.object({
  email:    z.string().email(),
  password: z.string().min(1),
});

// POST /api/auth/register
router.post('/register', async (req, res, next) => {
  try {
    const body = registerSchema.parse(req.body);
    const exists = await prisma.user.findUnique({ where: { email: body.email } });
    if (exists) return res.status(409).json({ message: 'An account with this email already exists.' });

    const hashed = await bcrypt.hash(body.password, 12);
    const user = await prisma.user.create({
      data: {
        name: body.name,
        email: body.email,
        password: hashed,
        settings: { create: {} },
      },
      select: { id: true, email: true, name: true, role: true, createdAt: true },
    });

    const token = await signToken({ userId: user.id, email: user.email, role: user.role });
    res.status(201).json({ data: { user, token } });
  } catch (err) {
    next(err);
  }
});

// POST /api/auth/login
router.post('/login', async (req, res, next) => {
  try {
    const body = loginSchema.parse(req.body);
    const user = await prisma.user.findUnique({ where: { email: body.email } });
    if (!user) return res.status(401).json({ message: 'Invalid email or password.' });

    const valid = await bcrypt.compare(body.password, user.password);
    if (!valid) return res.status(401).json({ message: 'Invalid email or password.' });

    const token = await signToken({ userId: user.id, email: user.email, role: user.role });
    const { password: _, ...safeUser } = user;
    res.json({ data: { user: safeUser, token } });
  } catch (err) {
    next(err);
  }
});

// GET /api/auth/me
router.get('/me', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user!.userId },
      select: { id: true, email: true, name: true, role: true, createdAt: true, settings: true },
    });
    if (!user) return res.status(404).json({ message: 'User not found.' });
    res.json({ data: user });
  } catch (err) {
    next(err);
  }
});

export default router;
