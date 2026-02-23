import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import type { SentimentType, ProgressIndicator, ChallengeCategory } from '@/types';

// ── Tailwind class merger ─────────────────────
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// ── Sentiment ────────────────────────────────
export const SENTIMENT_CONFIG: Record<SentimentType, { color: string; emoji: string; label: string }> = {
  frustrated: { color: '#ef4444', emoji: '😤', label: 'Frustrated' },
  overwhelmed: { color: '#f97316', emoji: '😰', label: 'Overwhelmed' },
  confused:   { color: '#eab308', emoji: '🤔', label: 'Confused' },
  anxious:    { color: '#f97316', emoji: '😟', label: 'Anxious' },
  neutral:    { color: '#6b7280', emoji: '😐', label: 'Neutral' },
  improving:  { color: '#3b82f6', emoji: '📈', label: 'Improving' },
  confident:  { color: '#22c55e', emoji: '💪', label: 'Confident' },
};

// ── Difficulty ───────────────────────────────
export function getDifficultyColor(score: number): string {
  if (score <= 3) return '#22c55e';
  if (score <= 6) return '#eab308';
  if (score <= 8) return '#f97316';
  return '#ef4444';
}

export function getDifficultyLabel(score: number): string {
  if (score <= 2) return 'Low';
  if (score <= 4) return 'Moderate';
  if (score <= 6) return 'High';
  if (score <= 8) return 'Severe';
  return 'Critical';
}

// ── Progress ─────────────────────────────────
export const PROGRESS_CONFIG: Record<ProgressIndicator, { icon: string; color: string }> = {
  stuck:       { icon: '🔴', color: '#ef4444' },
  exploring:   { icon: '🟡', color: '#eab308' },
  progressing: { icon: '🔵', color: '#3b82f6' },
  resolved:    { icon: '🟢', color: '#22c55e' },
};

// ── Categories ───────────────────────────────
export const CATEGORY_CONFIG: Record<ChallengeCategory, { icon: string; label: string }> = {
  stakeholder:  { icon: '👥', label: 'Stakeholder' },
  requirements: { icon: '📋', label: 'Requirements' },
  agile:        { icon: '🔄', label: 'Agile/Scrum' },
  documentation:{ icon: '📝', label: 'Documentation' },
  technical:    { icon: '⚙️', label: 'Technical' },
  politics:     { icon: '🏛️', label: 'Org Politics' },
  workload:     { icon: '⚖️', label: 'Workload' },
  other:        { icon: '💼', label: 'Other' },
};

// ── Parsing ──────────────────────────────────
export function parseAnalysisFromText(text: string) {
  try {
    const match = text.match(/<analysis>([\s\S]*?)<\/analysis>/);
    if (match) return JSON.parse(match[1]);
  } catch {}
  return null;
}

export function cleanMessageText(text: string): string {
  return text.replace(/<analysis>[\s\S]*?<\/analysis>/g, '').trim();
}

// ── Date formatting ──────────────────────────
export function formatRelativeTime(dateStr: string): string {
  const date = new Date(dateStr);
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  const mins = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);

  if (mins < 1)   return 'just now';
  if (mins < 60)  return `${mins}m ago`;
  if (hours < 24) return `${hours}h ago`;
  if (days < 7)   return `${days}d ago`;
  return date.toLocaleDateString();
}
