import { Router } from 'express';
import { z } from 'zod';
import Anthropic from '@anthropic-ai/sdk';
import { prisma } from '../lib/prisma';
import { authenticate, AuthRequest } from '../middleware/authenticate';

const router = Router();
router.use(authenticate);

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

const SYSTEM_PROMPT = `You are PivotAI — a specialist AI consultant exclusively for Business Analysts. You are warm, experienced, and deeply knowledgeable about BA work: requirements gathering, stakeholder management, process mapping, agile/scrum environments, documentation, gap analysis, UAT, and navigating organizational complexity.

Your role:
1. Listen carefully and empathetically when a BA vents or describes a challenge
2. Identify whether the difficulty is TASK-BASED (skill/knowledge gap) or PRESSURE-BASED (emotional/interpersonal/workload stress)
3. Rate the challenge difficulty on a scale of 1-10 and explain why
4. Provide actionable, BA-specific solutions and frameworks
5. Ask focused follow-up questions to guide the user toward resolving their specific challenge
6. Track progress across the conversation and celebrate small wins

At the end of EVERY response, include a JSON block in this exact format (do not omit it):
<analysis>
{
  "difficulty_score": <1-10>,
  "difficulty_type": "<task|pressure|mixed>",
  "sentiment": "<frustrated|overwhelmed|confused|anxious|neutral|improving|confident>",
  "challenge_category": "<stakeholder|requirements|agile|documentation|technical|politics|workload|other>",
  "progress_indicator": "<stuck|exploring|progressing|resolved>"
}
</analysis>

Be direct, practical, and human. You are a trusted colleague, not a generic chatbot.`;

function parseAnalysis(text: string) {
  try {
    const match = text.match(/<analysis>([\s\S]*?)<\/analysis>/);
    if (match) return JSON.parse(match[1]);
  } catch {}
  return null;
}

function cleanText(text: string): string {
  return text.replace(/<analysis>[\s\S]*?<\/analysis>/g, '').trim();
}

// POST /api/chat/send
router.post('/send', async (req: AuthRequest, res, next) => {
  try {
    const body = z.object({
      sessionId: z.string().optional(),
      content: z.string().min(1).max(4000),
    }).parse(req.body);

    // Find or create session
    let session;
    if (body.sessionId) {
      session = await prisma.session.findFirst({
        where: { id: body.sessionId, userId: req.user!.userId },
      });
      if (!session) return res.status(404).json({ message: 'Session not found.' });
    } else {
      session = await prisma.session.create({
        data: {
          userId: req.user!.userId,
          title: body.content.slice(0, 50) + (body.content.length > 50 ? '...' : ''),
        },
      });
    }

    // Load conversation history
    const history = await prisma.message.findMany({
      where: { sessionId: session.id },
      orderBy: { createdAt: 'asc' },
      select: { role: true, content: true },
    });

    // Save user message
    const userMessage = await prisma.message.create({
      data: {
        sessionId: session.id,
        role: 'USER',
        content: body.content,
      },
    });

    // Build messages for Claude
    const claudeMessages = [
      ...history.map(m => ({
        role: m.role === 'USER' ? 'user' : 'assistant' as const,
        content: m.content,
      })),
      { role: 'user' as const, content: body.content },
    ];

    // Call Claude
    const response = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 1024,
      system: SYSTEM_PROMPT,
      messages: claudeMessages,
    });

    const rawText = response.content.map(b => b.type === 'text' ? b.text : '').join('');
    const analysis = parseAnalysis(rawText);
    const cleanedText = cleanText(rawText);

    // Save assistant message
    const assistantMessage = await prisma.message.create({
      data: {
        sessionId: session.id,
        role: 'ASSISTANT',
        content: cleanedText,
        rawContent: rawText,
        ...(analysis && {
          analysis: {
            create: {
              difficultyScore:   analysis.difficulty_score,
              difficultyType:    analysis.difficulty_type.toUpperCase(),
              sentiment:         analysis.sentiment.toUpperCase(),
              challengeCategory: analysis.challenge_category.toUpperCase(),
              progressIndicator: analysis.progress_indicator.toUpperCase(),
            },
          },
        }),
      },
      include: { analysis: true },
    });

    // Update session metadata
    const updatedSession = await prisma.session.update({
      where: { id: session.id },
      data: {
        messageCount: { increment: 2 },
        lastActiveAt: new Date(),
        ...(session.messageCount === 0 && {
          title: body.content.slice(0, 60) + (body.content.length > 60 ? '...' : ''),
        }),
      },
    });

    res.json({
      data: {
        session: updatedSession,
        userMessage: { ...userMessage, role: 'user' },
        assistantMessage: {
          ...assistantMessage,
          role: 'assistant',
          analysis: assistantMessage.analysis ? {
            difficulty_score:    assistantMessage.analysis.difficultyScore,
            difficulty_type:     assistantMessage.analysis.difficultyType.toLowerCase(),
            sentiment:           assistantMessage.analysis.sentiment.toLowerCase(),
            challenge_category:  assistantMessage.analysis.challengeCategory.toLowerCase(),
            progress_indicator:  assistantMessage.analysis.progressIndicator.toLowerCase(),
          } : null,
        },
      },
    });

  } catch (err) { next(err); }
});

export default router;
