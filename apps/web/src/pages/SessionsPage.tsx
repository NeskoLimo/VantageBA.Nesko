import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { Trash2, MessageSquare, ChevronRight, Plus } from 'lucide-react';
import { sessionApi } from '@/lib/api';
import { formatRelativeTime, getDifficultyColor, PROGRESS_CONFIG, CATEGORY_CONFIG } from '@/lib/utils';
import type { Session } from '@/types';

export default function SessionsPage() {
  const navigate = useNavigate();
  const qc = useQueryClient();

  const { data: sessions = [], isLoading } = useQuery({
    queryKey: ['sessions'],
    queryFn: () => sessionApi.list().then(r => r.data.data as Session[]),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => sessionApi.delete(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['sessions'] }),
  });

  return (
    <div className="h-full overflow-y-auto p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-semibold text-white">Consultation Sessions</h1>
          <p className="text-text-muted text-sm mt-0.5">{sessions.length} session{sessions.length !== 1 ? 's' : ''} total</p>
        </div>
        <button onClick={() => navigate('/consult')} className="btn-primary">
          <Plus size={16} /> New Session
        </button>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="card p-4 h-20 animate-pulse bg-surface-elevated" />
          ))}
        </div>
      ) : sessions.length === 0 ? (
        <div className="card p-12 text-center">
          <MessageSquare size={32} className="text-text-muted mx-auto mb-3" />
          <h3 className="text-white font-medium mb-1">No sessions yet</h3>
          <p className="text-text-muted text-sm mb-4">Start your first BA consultation.</p>
          <button onClick={() => navigate('/consult')} className="btn-primary mx-auto">Begin consulting</button>
        </div>
      ) : (
        <div className="space-y-2">
          {sessions.map((session: Session) => (
            <div key={session.id}
              className="card p-4 flex items-center gap-4 cursor-pointer hover:border-brand-600/40 hover:bg-surface-elevated transition-all group"
              onClick={() => navigate(`/consult/${session.id}`)}>

              {/* Icon */}
              <div className="w-10 h-10 rounded-xl bg-surface-elevated border border-surface-border flex items-center justify-center shrink-0 text-lg group-hover:border-brand-600/30 transition-colors">
                {session.lastAnalysis ? CATEGORY_CONFIG[session.lastAnalysis.challenge_category]?.icon : '💬'}
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium text-white truncate">{session.title}</div>
                <div className="flex items-center gap-3 mt-1">
                  <span className="text-xs text-text-muted">{session.messageCount} messages</span>
                  <span className="text-text-muted">·</span>
                  <span className="text-xs text-text-muted">{formatRelativeTime(session.lastActiveAt)}</span>
                  {session.lastAnalysis && (
                    <>
                      <span className="text-text-muted">·</span>
                      <span className="text-xs font-medium" style={{ color: getDifficultyColor(session.lastAnalysis.difficulty_score) }}>
                        {session.lastAnalysis.difficulty_score}/10
                      </span>
                      <span className="text-xs">{PROGRESS_CONFIG[session.lastAnalysis.progress_indicator]?.icon}</span>
                    </>
                  )}
                </div>
              </div>

              {/* Status badge */}
              <div className={`text-xs px-2 py-0.5 rounded-full font-medium shrink-0 ${
                session.status === 'resolved'
                  ? 'bg-green-500/10 text-green-400 border border-green-500/20'
                  : session.status === 'archived'
                  ? 'bg-gray-500/10 text-gray-400 border border-gray-500/20'
                  : 'bg-brand-500/10 text-brand-300 border border-brand-500/20'
              }`}>
                {session.status}
              </div>

              {/* Actions */}
              <div className="flex items-center gap-1 shrink-0">
                <button onClick={e => { e.stopPropagation(); deleteMutation.mutate(session.id); }}
                  className="p-1.5 rounded-lg text-text-muted hover:text-red-400 hover:bg-red-500/10 transition-all opacity-0 group-hover:opacity-100">
                  <Trash2 size={14} />
                </button>
                <ChevronRight size={16} className="text-text-muted group-hover:text-text-secondary transition-colors" />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
