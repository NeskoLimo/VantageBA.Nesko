import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import {
  LayoutDashboard, MessageSquare, History,
  Settings, LogOut, Menu, X, Zap
} from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { cn } from '@/lib/utils';

const NAV_ITEMS = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/consult',   icon: MessageSquare,   label: 'New Consult' },
  { to: '/sessions',  icon: History,         label: 'Sessions' },
  { to: '/settings',  icon: Settings,        label: 'Settings' },
];

export default function AppLayout() {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const handleLogout = () => { logout(); navigate('/login'); };

  return (
    <div className="flex h-screen bg-surface overflow-hidden">
      {/* Sidebar */}
      <aside className={cn(
        'flex flex-col border-r border-surface-border bg-surface-card transition-all duration-300 overflow-hidden',
        sidebarOpen ? 'w-64' : 'w-16'
      )}>
        {/* Logo */}
        <div className="flex items-center gap-3 px-4 py-5 border-b border-surface-border">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center shrink-0 shadow-lg shadow-brand-900/50">
            <Zap size={16} className="text-white" />
          </div>
          {sidebarOpen && (
            <div>
              <div className="text-sm font-semibold text-white leading-none">VantageBA</div>
              <div className="text-[10px] text-brand-400 tracking-widest mt-0.5">.NESKO</div>
            </div>
          )}
        </div>

        {/* Nav */}
        <nav className="flex-1 p-3 space-y-1">
          {NAV_ITEMS.map(({ to, icon: Icon, label }) => (
            <NavLink key={to} to={to} className={({ isActive }) => cn(
              'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200',
              isActive
                ? 'bg-brand-600/20 text-brand-300 border border-brand-600/30'
                : 'text-text-secondary hover:bg-surface-elevated hover:text-text-primary'
            )}>
              <Icon size={18} className="shrink-0" />
              {sidebarOpen && <span>{label}</span>}
            </NavLink>
          ))}
        </nav>

        {/* User + toggle */}
        <div className="p-3 border-t border-surface-border space-y-2">
          {sidebarOpen && user && (
            <div className="flex items-center gap-3 px-2 py-2">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-brand-600 to-violet-600 flex items-center justify-center text-xs font-bold text-white shrink-0">
                {user.name.charAt(0).toUpperCase()}
              </div>
              <div className="min-w-0">
                <div className="text-xs font-medium text-text-primary truncate">{user.name}</div>
                <div className="text-[10px] text-text-muted truncate">{user.email}</div>
              </div>
            </div>
          )}
          <button onClick={handleLogout} className={cn(
            'btn-ghost w-full text-red-400 hover:text-red-300 hover:bg-red-500/10',
            !sidebarOpen && 'justify-center'
          )}>
            <LogOut size={16} />
            {sidebarOpen && 'Sign out'}
          </button>
          <button onClick={() => setSidebarOpen(!sidebarOpen)} className="btn-ghost w-full justify-center">
            {sidebarOpen ? <X size={16} /> : <Menu size={16} />}
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 overflow-hidden">
        <Outlet />
      </main>
    </div>
  );
}
