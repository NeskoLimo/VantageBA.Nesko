import { create } from 'zustand';
import type { Session, Message, Analysis } from '@/types';

interface SessionState {
  sessions: Session[];
  activeSession: Session | null;
  messages: Message[];
  currentAnalysis: Analysis | null;
  isLoading: boolean;

  setSessions: (sessions: Session[]) => void;
  setActiveSession: (session: Session | null) => void;
  addSession: (session: Session) => void;
  updateSession: (id: string, updates: Partial<Session>) => void;
  removeSession: (id: string) => void;
  setMessages: (messages: Message[]) => void;
  addMessage: (message: Message) => void;
  setCurrentAnalysis: (analysis: Analysis | null) => void;
  setLoading: (loading: boolean) => void;
  clearActive: () => void;
}

export const useSessionStore = create<SessionState>((set) => ({
  sessions: [],
  activeSession: null,
  messages: [],
  currentAnalysis: null,
  isLoading: false,

  setSessions: (sessions) => set({ sessions }),
  setActiveSession: (session) => set({ activeSession: session }),
  addSession: (session) => set(state => ({ sessions: [session, ...state.sessions] })),
  updateSession: (id, updates) =>
    set(state => ({
      sessions: state.sessions.map(s => s.id === id ? { ...s, ...updates } : s),
      activeSession: state.activeSession?.id === id
        ? { ...state.activeSession, ...updates }
        : state.activeSession,
    })),
  removeSession: (id) =>
    set(state => ({ sessions: state.sessions.filter(s => s.id !== id) })),
  setMessages: (messages) => set({ messages }),
  addMessage: (message) => set(state => ({ messages: [...state.messages, message] })),
  setCurrentAnalysis: (analysis) => set({ currentAnalysis: analysis }),
  setLoading: (isLoading) => set({ isLoading }),
  clearActive: () => set({ activeSession: null, messages: [], currentAnalysis: null }),
}));
