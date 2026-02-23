import { Router } from 'express';
import { prisma } from '../lib/prisma';
import { authenticate, AuthRequest } from '../middleware/authenticate';
import { subDays, format } from 'date-fns';

const router = Router();
router.use(authenticate);

// GET /api/dashboard/stats
router.get('/stats', async (req: AuthRequest, res, next) => {
  try {
    const userId = req.user!.userId;
    const sevenDaysAgo = subDays(new Date(), 7);

    const [sessions, recentAnalyses] = await Promise.all([
      prisma.session.findMany({
        where: { userId },
        select: { status: true },
      }),
      prisma.analysis.findMany({
        where: {
          message: {
            session: { userId },
            createdAt: { gte: sevenDaysAgo },
          },
        },
        include: { message: { select: { createdAt: true } } },
        orderBy: { createdAt: 'asc' },
      }),
    ]);

    const totalSessions    = sessions.length;
    const resolvedSessions = sessions.filter(s => s.status === 'RESOLVED').length;
    const avgDifficulty    = recentAnalyses.length
      ? recentAnalyses.reduce((sum, a) => sum + a.difficultyScore, 0) / recentAnalyses.length
      : 0;

    // Dominant sentiment
    const sentimentCounts: Record<string, number> = {};
    recentAnalyses.forEach(a => {
      sentimentCounts[a.sentiment] = (sentimentCounts[a.sentiment] || 0) + 1;
    });
    const dominantSentiment = Object.entries(sentimentCounts)
      .sort((a, b) => b[1] - a[1])[0]?.[0]?.toLowerCase() || 'neutral';

    // Top category
    const catCounts: Record<string, number> = {};
    recentAnalyses.forEach(a => {
      catCounts[a.challengeCategory] = (catCounts[a.challengeCategory] || 0) + 1;
    });
    const topCategory = Object.entries(catCounts)
      .sort((a, b) => b[1] - a[1])[0]?.[0]?.toLowerCase() || 'other';

    // Weekly trend (last 7 days)
    const trendMap: Record<string, { total: number; count: number }> = {};
    for (let i = 6; i >= 0; i--) {
      const day = format(subDays(new Date(), i), 'MMM d');
      trendMap[day] = { total: 0, count: 0 };
    }
    recentAnalyses.forEach(a => {
      const day = format(new Date(a.message.createdAt), 'MMM d');
      if (trendMap[day]) {
        trendMap[day].total += a.difficultyScore;
        trendMap[day].count += 1;
      }
    });
    const weeklyTrend = Object.entries(trendMap).map(([date, v]) => ({
      date,
      difficulty: v.count > 0 ? Math.round((v.total / v.count) * 10) / 10 : 0,
      sessions:   v.count,
    }));

    res.json({
      data: {
        totalSessions,
        resolvedSessions,
        avgDifficultyScore: Math.round(avgDifficulty * 10) / 10,
        dominantSentiment,
        topCategory,
        weeklyTrend,
      },
    });
  } catch (err) { next(err); }
});

export default router;
