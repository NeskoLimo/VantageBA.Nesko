import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { MessageSquare, TrendingUp, CheckCircle2, AlertCircle, Plus } from 'lucide-react';
import { dashboardApi } from '@/lib/api';
import { useAuthStore } from '@/store/authStore';
import { SENTIMENT_CONFIG, getDifficultyColor, CATEGORY_CONFIG } from '@/lib/utils';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import type { DashboardStats } from '@/types';

function StatCard({ icon: Icon, label, value, sub, color = '#4f46e5' }: any) {
  return (
    <div className="card p-5 flex items-start gap-4">
      <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0" style={{ background: `${color}20`, border: `1px solid ${color}30` }}>
        <Icon size={18} style={{ color }} />
      </div>
      <div>
        <div className="text-2xl font-bold text-white">{value}</div>
        <div className="text-xs font-medium text-text-secondary mt-0.5">{label}</div>
        {sub && <div className="text-xs text-text-muted mt-0.5">{sub}</div>}
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const { user } = useAuthStore();
  const navigate = useNavigate();

  const { data, isLoading } = useQuery({
    queryKey: ['dashboard-stats'],
    queryFn: () => dashboardApi.stats().then(r => r.data.data as DashboardStats),
  });

  const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 17) return 'Good afternoon';
    return 'Good evening';
  };

  return (
    <div className="h-full overflow-y-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-white">
            {greeting()}, {user?.name.split(' ')[0]} 👋
          </h1>
          <p className="text-text-muted text-sm mt-0.5">Here's your professional wellbeing overview</p>
        </div>
        <button onClick={() => navigate('/consult')} className="btn-primary">
          <Plus size={16} /> New Consultation
        </button>
      </div>

      {/* Stats Grid */}
      {isLoading ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="card p-5 h-24 animate-pulse bg-surface-elevated" />
          ))}
        </div>
      ) : data ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard icon={MessageSquare} label="Total Sessions" value={data.totalSessions} sub="All time" />
          <StatCard icon={CheckCircle2} label="Resolved" value={data.resolvedSessions}
            sub={`${Math.round((data.resolvedSessions / (data.totalSessions || 1)) * 100)}% resolution rate`}
            color="#22c55e" />
          <StatCard icon={TrendingUp} label="Avg Difficulty"
            value={`${data.avgDifficultyScore.toFixed(1)}/10`}
            color={getDifficultyColor(data.avgDifficultyScore)} />
          <StatCard icon={AlertCircle} label="Top Challenge"
            value={CATEGORY_CONFIG[data.topCategory]?.icon || '💼'}
            sub={CATEGORY_CONFIG[data.topCategory]?.label}
            color="#8b5cf6" />
        </div>
      ) : (
        // Empty state
        <div className="card p-10 text-center">
          <div className="text-4xl mb-3">⚡</div>
          <h3 className="text-white font-medium mb-1">No data yet</h3>
          <p className="text-text-muted text-sm mb-4">Start your first consultation to see your analytics here.</p>
          <button onClick={() => navigate('/consult')} className="btn-primary mx-auto">
            Start consulting
          </button>
        </div>
      )}

      {/* Trend Chart */}
      {data?.weeklyTrend && data.weeklyTrend.length > 0 && (
        <div className="card p-5">
          <h2 className="text-sm font-semibold text-white mb-4">Difficulty Trend — Last 7 Days</h2>
          <ResponsiveContainer width="100%" height={180}>
            <LineChart data={data.weeklyTrend}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e1c2e" />
              <XAxis dataKey="date" tick={{ fill: '#4a4862', fontSize: 11 }} tickLine={false} />
              <YAxis domain={[0, 10]} tick={{ fill: '#4a4862', fontSize: 11 }} tickLine={false} />
              <Tooltip
                contentStyle={{ background: '#0d0d18', border: '1px solid #1e1c2e', borderRadius: 8, fontSize: 12 }}
                labelStyle={{ color: '#9896b0' }}
                itemStyle={{ color: '#818cf8' }}
              />
              <Line type="monotone" dataKey="difficulty" stroke="#6366f1" strokeWidth={2}
                dot={{ fill: '#6366f1', r: 4 }} activeDot={{ r: 6 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Current sentiment */}
      {data?.dominantSentiment && (
        <div className="card p-5 flex items-center gap-4">
          <div className="text-3xl">{SENTIMENT_CONFIG[data.dominantSentiment].emoji}</div>
          <div>
            <div className="text-xs text-text-muted mb-0.5">Current Dominant Sentiment</div>
            <div className="text-sm font-semibold" style={{ color: SENTIMENT_CONFIG[data.dominantSentiment].color }}>
              {SENTIMENT_CONFIG[data.dominantSentiment].label}
            </div>
          </div>
          <div className="ml-auto text-right">
            <div className="text-xs text-text-muted">Based on recent sessions</div>
            <button onClick={() => navigate('/sessions')} className="text-xs text-brand-400 hover:text-brand-300 mt-0.5 transition-colors">
              View all sessions →
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
