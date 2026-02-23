import { useAuthStore } from '@/store/authStore';

export default function SettingsPage() {
  const { user } = useAuthStore();

  return (
    <div className="h-full overflow-y-auto p-6 max-w-2xl">
      <div className="mb-6">
        <h1 className="text-xl font-semibold text-white">Settings</h1>
        <p className="text-text-muted text-sm mt-0.5">Manage your account and preferences</p>
      </div>

      {/* Profile */}
      <div className="card p-5 mb-4">
        <h2 className="text-sm font-semibold text-white mb-4">Profile</h2>
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-brand-600 to-violet-600 flex items-center justify-center text-lg font-bold text-white">
            {user?.name.charAt(0).toUpperCase()}
          </div>
          <div>
            <div className="text-white font-medium">{user?.name}</div>
            <div className="text-text-muted text-sm">{user?.email}</div>
          </div>
        </div>
      </div>

      {/* Preferences — Phase 1 placeholder */}
      <div className="card p-5">
        <h2 className="text-sm font-semibold text-white mb-3">Preferences</h2>
        <p className="text-text-muted text-sm">
          Additional settings (email digest, research participation, notifications) will be available in Phase 2.
        </p>
      </div>
    </div>
  );
}
