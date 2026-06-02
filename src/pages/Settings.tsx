import { useApp } from "../hooks/useAppStore";
import { isSupabaseConfigured } from "../lib/supabase";
import type { Role } from "../types";

export default function Settings() {
  const { currentRole, setCurrentRole, profiles, currentUserId } = useApp();
  const currentProfile = profiles.find((p) => p.id === currentUserId);

  return (
    <div className="max-w-2xl space-y-6">
      <section className="card p-5">
        <h2 className="text-base font-semibold text-gray-900 mb-4">Workspace Profile</h2>
        <div className="space-y-3">
          <div className="flex items-center gap-4">
            <span className="w-10 h-10 rounded-full bg-accent-100 text-accent-700 flex items-center justify-center text-lg font-bold">
              {currentProfile?.full_name?.[0] ?? "U"}
            </span>
            <div>
              <p className="text-sm font-medium text-gray-900">{currentProfile?.full_name ?? "Demo User"}</p>
              <p className="text-xs text-gray-500">{currentProfile?.team ?? "growth"} team</p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div><span className="text-gray-500">Role:</span> <span className="text-gray-900 capitalize">{currentRole}</span></div>
            <div><span className="text-gray-500">Mode:</span> <span className="text-gray-900">{isSupabaseConfigured ? "Connected" : "Demo"}</span></div>
          </div>
        </div>
      </section>

      <section className="card p-5">
        <h2 className="text-base font-semibold text-gray-900 mb-4">Demo Role Switcher</h2>
        <p className="text-sm text-gray-500 mb-3">
          Switch between demo roles to see how data access changes. Admins see all records, managers see team records, reps see only their own.
        </p>
        <div className="flex gap-2">
          {(["admin", "manager", "rep"] as Role[]).map((role) => (
            <button
              key={role}
              onClick={() => setCurrentRole(role)}
              className={`px-4 py-2 text-sm font-medium rounded-md transition-colors capitalize ${
                currentRole === role
                  ? "bg-accent-600 text-white"
                  : "bg-gray-100 text-gray-700 hover:bg-gray-200"
              }`}
            >
              {role}
            </button>
          ))}
        </div>
        <p className="mt-3 text-xs text-gray-400">
          Current: {currentRole} — {currentRole === "admin" ? "can see all records" : currentRole === "manager" ? "can filter by owner/team" : "sees only own assigned records"}
        </p>
      </section>

      <section className="card p-5">
        <h2 className="text-base font-semibold text-gray-900 mb-4">User Preferences</h2>
        <div className="space-y-3">
          <div>
            <label className="flex items-center gap-2 text-sm text-gray-700">
              <input type="checkbox" defaultChecked className="rounded border-gray-300 text-accent-600 focus:ring-accent-500" />
              Show overdue tasks on dashboard
            </label>
          </div>
          <div>
            <label className="flex items-center gap-2 text-sm text-gray-700">
              <input type="checkbox" defaultChecked className="rounded border-gray-300 text-accent-600 focus:ring-accent-500" />
              Enable activity notifications
            </label>
          </div>
          <div>
            <label className="flex items-center gap-2 text-sm text-gray-700">
              <input type="checkbox" className="rounded border-gray-300 text-accent-600 focus:ring-accent-500" />
              Compact table view
            </label>
          </div>
        </div>
      </section>

      <section className="card p-5">
        <h2 className="text-base font-semibold text-gray-900 mb-4">Supabase Connection Status</h2>
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className={`w-2.5 h-2.5 rounded-full ${isSupabaseConfigured ? "bg-green-500" : "bg-yellow-400"}`} />
            <span className="text-sm text-gray-700">
              {isSupabaseConfigured ? "Connected to Supabase" : "Demo Mode (no Supabase connection)"}
            </span>
          </div>
          <div className="text-xs text-gray-400 space-y-1">
            <p>VITE_SUPABASE_URL: {import.meta.env.VITE_SUPABASE_URL ? "Set" : "Not set"}</p>
            <p>VITE_SUPABASE_PUBLISHABLE_KEY: {import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ? "Set" : "Not set"}</p>
          </div>
          {!isSupabaseConfigured && (
            <p className="text-xs text-gray-500 mt-2">
              The app is running in demo mode with sample data. To connect to Supabase, set VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY in your .env file.
            </p>
          )}
        </div>
      </section>
    </div>
  );
}
