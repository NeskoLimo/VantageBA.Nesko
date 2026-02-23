// ─────────────────────────────────────────────
// VantageBA.Nesko — Shared Types
// ─────────────────────────────────────────────

export interface User {
  id: string;
  email: string;
  name: string;
  role: 'user' | 'admin';
  createdAt: string;
  settings?: UserSettings;
}

export interface UserSettings {
  emailDigest: boolean;
  anonymousResearch: boolean;
  theme: 'dark' | 'light';
}

// ── Sessions ────────────────────────────────
export type SessionStatus = 'active' | 'resolved' | 'archived';

export interface Session {
  id: string;
  userId: string;
  title: string;
  status: SessionStatus;
  messageCount: number;
  lastAnalysis?: Analysis | null;
  createdAt: string;
  lastActiveAt: string;
}

// ── Messages ────────────────────────────────
export type MessageRole = 'user' | 'assistant';

export interface Message {
  id: string;
  sessionId: string;
  role: MessageRole;
  content: string;
  analysis?: Analysis | null;
  createdAt: string;
}

// ── Analysis ────────────────────────────────
export type DifficultyType  = 'task' | 'pressure' | 'mixed';
export type SentimentType   = 'frustrated' | 'overwhelmed' | 'confused' | 'anxious' | 'neutral' | 'improving' | 'confident';
export type ChallengeCategory = 'stakeholder' | 'requirements' | 'agile' | 'documentation' | 'technical' | 'politics' | 'workload' | 'other';
export type ProgressIndicator = 'stuck' | 'exploring' | 'progressing' | 'resolved';

export interface Analysis {
  difficulty_score: number;          // 1–10
  difficulty_type: DifficultyType;
  sentiment: SentimentType;
  challenge_category: ChallengeCategory;
  progress_indicator: ProgressIndicator;
}

// ── API Response Types ────────────────────────
export interface ApiResponse<T> {
  data: T;
  message?: string;
}

export interface ApiError {
  message: string;
  code?: string;
  statusCode: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  hasMore: boolean;
}

// ── Auth ────────────────────────────────────
export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterCredentials {
  name: string;
  email: string;
  password: string;
}

export interface AuthResponse {
  user: User;
  token: string;
}

// ── Chat ────────────────────────────────────
export interface SendMessagePayload {
  sessionId?: string;        // omit to create new session
  content: string;
}

export interface SendMessageResponse {
  session: Session;
  userMessage: Message;
  assistantMessage: Message;
}

// ── Dashboard ───────────────────────────────
export interface DashboardStats {
  totalSessions: number;
  resolvedSessions: number;
  avgDifficultyScore: number;
  dominantSentiment: SentimentType;
  topCategory: ChallengeCategory;
  weeklyTrend: TrendPoint[];
}

export interface TrendPoint {
  date: string;
  difficulty: number;
  sessions: number;
}
