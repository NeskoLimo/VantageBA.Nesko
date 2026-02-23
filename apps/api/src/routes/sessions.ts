import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma';
import { authenticate, AuthRequest } from '../middleware/authenticate';

const router = Router();
router.use(authenticate);

// GET /api/sessions
router.get('/', async (req: AuthRequest, res, next) => {
  try {
    const sessions = await prisma.session.findMany({
      where: { userId: req.user!.userId },
      orderBy: { lastActiveAt: 'desc' },
      include: {
        messages: {
          where: { role: 'ASSISTANT' },
          orderBy: { createdAt: 'desc' },
          take: 1,
          include: { analysis: true },
        },
      },
    });

    const shaped = sessions.map(s => ({
      id: s.id, userId: s.userId, title: s.title,
      status: s.status.toLowerCase(),
      messageCount: s.messageCount,
      createdAt: s.createdAt, lastActiveAt: s.lastActiveAt,
      lastAnalysis: s.messages[0]?.analysis
        ? shapeAnalysis(s.messages[0].analysis)
        : null,
    }));
    res.json({ data: shaped });
  } catch (err) { next(err); }
});

// GET /api/sessions/:id
router.get('/:id', async (req: AuthRequest, res, next) => {
  try {
    const session = await prisma.session.findFirst({
      where: { id: req.params.id, userId: req.user!.userId },
    });
    if (!session) return res.status(404).json({ message: 'Session not found.' });
    res.json({ data: session });
  } catch (err) { next(err); }
});

// GET /api/sessions/:id/messages
router.get('/:id/messages', async (req: AuthRequest, res, next) => {
  try {
    const session = await prisma.session.findFirst({
      where: { id: req.params.id, userId: req.user!.userId },
    });
    if (!session) return res.status(404).json({ message: 'Session not found.' });

    const messages = await prisma.message.findMany({
      where: { sessionId: req.params.id },
      orderBy: { createdAt: 'asc' },
      include: { analysis: true },
    });

    const shaped = messages.map(m => ({
      id: m.id, sessionId: m.sessionId,
      role: m.role.toLowerCase(),
      content: m.content,
      createdAt: m.createdAt,
      analysis: m.analysis ? shapeAnalysis(m.analysis) : null,
    }));
    res.json({ data: shaped });
  } catch (err) { next(err); }
});

// POST /api/sessions
router.post('/', async (req: AuthRequest, res, next) => {
  try {
    const { title } = z.object({ title: z.string().optional() }).parse(req.body);
    const session = await prisma.session.create({
      data: { userId: req.user!.userId, title: title || 'New Consultation' },
    });
    res.status(201).json({ data: session });
  } catch (err) { next(err); }
});

// PATCH /api/sessions/:id
router.patch('/:id', async (req: AuthRequest, res, next) => {
  try {
    const schema = z.object({
      title: z.string().max(200).optional(),
      status: z.enum(['active', 'resolved', 'archived']).optional(),
    });
    const body = schema.parse(req.body);
    const session = await prisma.session.findFirst({
      where: { id: req.params.id, userId: req.user!.userId },
    });
    if (!session) return res.status(404).json({ message: 'Session not found.' });

    const updated = await prisma.session.update({
      where: { id: req.params.id },
      data: {
        ...(body.title && { title: body.title }),
        ...(body.status && { status: body.status.toUpperCase() as any }),
      },
    });
    res.json({ data: updated });
  } catch (err) { next(err); }
});

// DELETE /api/sessions/:id
router.delete('/:id', async (req: AuthRequest, res, next) => {
  try {
    const session = await prisma.session.findFirst({
      where: { id: req.params.id, userId: req.user!.userId },
    });
    if (!session) return res.status(404).json({ message: 'Session not found.' });
    await prisma.session.delete({ where: { id: req.params.id } });
    res.json({ message: 'Session deleted.' });
  } catch (err) { next(err); }
});

// ── Helpers ──────────────────────────────────
function shapeAnalysis(a: any) {
  return {
    difficulty_score:    a.difficultyScore,
    difficulty_type:     a.difficultyType.toLowerCase(),
    sentiment:           a.sentiment.toLowerCase(),
    challenge_category:  a.challengeCategory.toLowerCase(),
    progress_indicator:  a.progressIndicator.toLowerCase(),
  };
}

export default router;
