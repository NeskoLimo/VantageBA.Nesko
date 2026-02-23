import { useState, useRef, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Send, Zap } from 'lucide-react';
import { chatApi, sessionApi } from '@/lib/api';
import {
  cleanMessageText, parseAnalysisFromText,
  SENTIMENT_CONFIG, getDifficultyColor, PROGRESS_CONFIG, CATEGORY_CONFIG
} from '@/lib/utils';
import type { Message, Analysis, Session } from '@/types';
import { cn } from '@/lib/utils';

const QUICK_STARTS = [
  { emoji: '😤', label: 'Stakeholder conflict',  text: "My stakeholders keep changing requirements and I don't know how to manage it." },
  { emoji: '😰', label: 'Workload overwhelm',    text: "I'm juggling 3 projects at once with conflicting deadlines and I can't prioritize." },
  { emoji: '🤔', label: 'Requirements gap',      text: "I'm struggling to get clear requirements — no one can agree on scope." },
  { emoji: '📋', label: 'Documentation stuck',   text: "I don't know how to structure my BRD for this type of project." },
];

function AnalysisBadge({ analysis }: { analysis: Analysis }) {
  return (
    <div className="flex flex-wrap gap-2 mt-2">
      <span className="text-xs px-2.5 py-1 rounded-full font-medium"
        style={{ background: `${getDifficultyColor(analysis.difficulty_score)}15`, color: getDifficultyColor(analysis.difficulty_score), border: `1px solid ${getDifficultyColor(analysis.difficulty_score)}30` }}>
        🎯 {analysis.difficulty_score}/10
      </span>
      <span className="text-xs px-2.5 py-1 rounded-full font-medium"
        style={{ background: `${SENTIMENT_CONFIG[analysis.sentiment].color}15`, color: SENTIMENT_CONFIG[analysis.sentiment].color, border: `1px solid ${SENTIMENT_CONFIG[analysis.sentiment].color}30` }}>
        {SENTIMENT_CONFIG[analysis.sentiment].emoji} {analysis.sentiment}
      </span>
      <span className="text-xs px-2.5 py-1 rounded-full bg-surface-hover text-text-secondary border border-surface-border">
        {CATEGORY_CONFIG[analysis.challenge_category]?.icon} {CATEGORY_CONFIG[analysis.challenge_category]?.label}
      </span>
      <span className="text-xs px-2.5 py-1 rounded-full bg-surface-hover text-text-secondary border border-surface-border">
        {PROGRESS_CONFIG[analysis.progress_indicator]?.icon} {analysis.progress_indicator}
      </span>
    </div>
  );
}

export default function ConsultPage() {
  const { sessionId } = useParams();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [activeSessionId, setActiveSessionId] = useState<string | undefined>(sessionId);
  const [currentAnalysis, setCurrentAnalysis] = useState<Analysis | null>(null);
  const [sending, setSending] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Load existing session messages
  const { isLoading: loadingSession } = useQuery({
    queryKey: ['session-messages', sessionId],
    queryFn: async () => {
      if (!sessionId) return [];
      const [sessRes, msgsRes] = await Promise.all([
        sessionApi.get(sessionId),
        sessionApi.messages(sessionId),
      ]);
      const msgs = msgsRes.data.data as Message[];
      setMessages(msgs);
      setActiveSessionId(sessionId);
      const lastAnalysis = msgs.filter(m => m.analysis).at(-1)?.analysis;
      if (lastAnalysis) setCurrentAnalysis(lastAnalysis);
      return msgs;
    },
    enabled: !!sessionId,
  });

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, sending]);

  const sendMutation = useMutation({
    mutationFn: (content: string) =>
      chatApi.send({ sessionId: activeSessionId, content }),
    onSuccess: (res) => {
      const { session, userMessage, assistantMessage } = res.data.data;
      setActiveSessionId(session.id);
      if (!sessionId) navigate(`/consult/${session.id}`, { replace: true });
      const analysis = parseAnalysisFromText(assistantMessage.content);
      const cleanedMsg = { ...assistantMessage, content: cleanMessageText(assistantMessage.content) };
      if (analysis) { cleanedMsg.analysis = analysis; setCurrentAnalysis(analysis); }
      setMessages(prev => [...prev, userMessage, cleanedMsg]);
      qc.invalidateQueries({ queryKey: ['sessions'] });
      qc.invalidateQueries({ queryKey: ['dashboard-stats'] });
    },
  });

  const handleSend = async () => {
    const content = input.trim();
    if (!content || sending) return;
    setInput('');
    setSending(true);
    if (textareaRef.current) textareaRef.current.style.height = 'auto';
    // Optimistically add user message
    const tempUserMsg: Message = { id: `temp-${Date.now()}`, sessionId: activeSessionId || '', role: 'user', content, createdAt: new Date().toISOString() };
    setMessages(prev => [...prev, tempUserMsg]);
    try { await sendMutation.mutateAsync(content); }
    finally { setSending(false); }
  };

  const handleKey = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); }
  };

  const autoResize = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    e.target.style.height = 'auto';
    e.target.style.height = Math.min(e.target.scrollHeight, 160) + 'px';
  };

  const isEmpty = messages.length === 0 && !loadingSession;

  return (
    <div className="h-full flex overflow-hidden">
      {/* Chat area */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <div className="glass px-6 py-4 border-b border-surface-border flex items-center gap-3">
          <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center">
            <Zap size={14} className="text-white" />
          </div>
          <div>
            <div className="text-sm font-semibold text-white">PivotAI Consultant</div>
            <div className="text-xs text-text-muted">Specialized for Business Analysts</div>
          </div>
          {currentAnalysis && (
            <div className="ml-auto flex items-center gap-2">
              <span className="text-xs px-2 py-1 rounded-full font-medium"
                style={{ background: `${getDifficultyColor(currentAnalysis.difficulty_score)}15`, color: getDifficultyColor(currentAnalysis.difficulty_score) }}>
                {currentAnalysis.difficulty_score}/10
              </span>
              <span className="text-xs px-2 py-1 rounded-full font-medium"
                style={{ background: `${SENTIMENT_CONFIG[currentAnalysis.sentiment].color}15`, color: SENTIMENT_CONFIG[currentAnalysis.sentiment].color }}>
                {SENTIMENT_CONFIG[currentAnalysis.sentiment].emoji} {currentAnalysis.sentiment}
              </span>
            </div>
          )}
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-6">
          {isEmpty && (
            <div className="max-w-lg mx-auto mt-12 text-center animate-fade-in">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center mx-auto mb-5 shadow-xl shadow-brand-900/40">
                <Zap size={26} className="text-white" />
              </div>
              <h2 className="text-lg font-semibold text-white mb-2">Start your consultation</h2>
              <p className="text-text-muted text-sm mb-6 leading-relaxed">
                Describe any BA challenge — technical, interpersonal, or process-related. I'll analyze the difficulty and guide you step by step.
              </p>
              <div className="grid grid-cols-2 gap-3">
                {QUICK_STARTS.map(({ emoji, label, text }) => (
                  <button key={label} onClick={() => { setInput(text); textareaRef.current?.focus(); }}
                    className="card p-3 text-left hover:border-brand-600/40 hover:bg-surface-elevated transition-all group">
                    <div className="text-lg mb-1">{emoji}</div>
                    <div className="text-xs font-medium text-white group-hover:text-brand-300 transition-colors">{label}</div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((msg, i) => {
            const isUser = msg.role === 'user';
            const isTemp = msg.id.startsWith('temp-');
            return (
              <div key={msg.id || i} className={cn('mb-5 flex animate-slide-up', isUser ? 'justify-end' : 'justify-start')}>
                {!isUser && (
                  <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center shrink-0 mr-2.5 mt-0.5 shadow-md shadow-brand-900/40">
                    <Zap size={13} className="text-white" />
                  </div>
                )}
                <div className={cn('max-w-[72%]', isUser && 'items-end flex flex-col')}>
                  <div className={cn(
                    'px-4 py-3 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap',
                    isUser
                      ? 'bg-gradient-to-br from-brand-600 to-brand-700 text-white rounded-br-sm shadow-lg shadow-brand-900/30'
                      : 'bg-surface-card border border-surface-border text-text-primary rounded-bl-sm',
                    isTemp && 'opacity-70'
                  )}>
                    {msg.content}
                  </div>
                  {msg.analysis && <AnalysisBadge analysis={msg.analysis} />}
                </div>
              </div>
            );
          })}

          {sending && (
            <div className="flex items-start gap-2.5 mb-5 animate-fade-in">
              <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center shrink-0">
                <Zap size={13} className="text-white" />
              </div>
              <div className="card px-4 py-3 flex gap-1.5 items-center">
                {[0, 1, 2].map(i => (
                  <div key={i} className="w-1.5 h-1.5 rounded-full bg-text-muted animate-pulse-dot" style={{ animationDelay: `${i * 0.2}s` }} />
                ))}
              </div>
            </div>
          )}

          <div ref={bottomRef} />
        </div>

        {/* Input */}
        <div className="glass p-4 border-t border-surface-border">
          <div className="flex gap-3 items-end bg-surface-card border border-surface-border rounded-2xl px-4 py-3 focus-within:border-brand-600 transition-colors">
            <textarea
              ref={textareaRef}
              value={input}
              onChange={e => { setInput(e.target.value); autoResize(e); }}
              onKeyDown={handleKey}
              placeholder="Describe your challenge, ask for guidance, or just vent freely..."
              rows={1}
              className="flex-1 bg-transparent border-none outline-none text-sm text-text-primary placeholder-text-muted resize-none max-h-40 font-sans leading-relaxed"
            />
            <button onClick={handleSend} disabled={sending || !input.trim()}
              className={cn(
                'w-8 h-8 rounded-xl flex items-center justify-center shrink-0 transition-all',
                input.trim() && !sending
                  ? 'bg-brand-600 hover:bg-brand-500 text-white shadow-md shadow-brand-900/40'
                  : 'bg-surface-border text-text-muted cursor-not-allowed'
              )}>
              <Send size={14} />
            </button>
          </div>
          <p className="text-center text-[11px] text-text-muted mt-2">
            Enter to send · Shift+Enter for new line · Conversations are encrypted and saved
          </p>
        </div>
      </div>
    </div>
  );
}
