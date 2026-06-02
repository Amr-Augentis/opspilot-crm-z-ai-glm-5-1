import { useApp } from "../hooks/useAppStore";
import { Link } from "react-router-dom";

export default function Dashboard() {
  const { getFilteredContacts, getFilteredDeals, getFilteredTasks, getFilteredActivities } = useApp();

  const contacts = getFilteredContacts();
  const deals = getFilteredDeals();
  const tasks = getFilteredTasks();
  const activities = getFilteredActivities();

  const pipelineValue = deals
    .filter((d) => d.stage !== "won" && d.stage !== "lost")
    .reduce((sum, d) => sum + d.value, 0);

  const activeContacts = contacts.filter((c) => c.status === "active").length;
  const overdueTasks = tasks.filter(
    (t) => t.status === "open" && t.due_date && new Date(t.due_date) < new Date()
  );

  const atRiskContacts = contacts.filter((c) => c.status === "at_risk");
  const leadContacts = contacts.filter((c) => c.status === "lead");

  const tasksDueToday = tasks.filter(
    (t) => t.status === "open" && t.due_date === new Date().toISOString().split("T")[0]
  );

  const tasksDueThisWeek = tasks.filter((t) => {
    if (t.status !== "open" || !t.due_date) return false;
    const due = new Date(t.due_date);
    const now = new Date();
    const weekFromNow = new Date();
    weekFromNow.setDate(now.getDate() + 7);
    return due >= now && due <= weekFromNow;
  });

  const weeklyFollowupHealth =
    tasksDueThisWeek.length === 0
      ? "healthy"
      : overdueTasks.length > tasksDueThisWeek.length * 0.5
      ? "at_risk"
      : "needs_attention";

  const recentActivities = activities.slice(0, 8);

  const riskSummary = {
    high: contacts.filter((c) => (c.risk_score ?? 0) >= 60).length,
    medium: contacts.filter((c) => (c.risk_score ?? 0) >= 30 && (c.risk_score ?? 0) < 60).length,
    low: contacts.filter((c) => (c.risk_score ?? 0) < 30).length,
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          label="Pipeline Value"
          value={`$${pipelineValue.toLocaleString()}`}
          sub={`${deals.filter((d) => d.stage !== "won" && d.stage !== "lost").length} active deals`}
          accent
        />
        <MetricCard
          label="Active Contacts"
          value={activeContacts.toString()}
          sub={`${contacts.length} total`}
        />
        <MetricCard
          label="Overdue Tasks"
          value={overdueTasks.length.toString()}
          sub={overdueTasks.length > 0 ? "needs attention" : "all on track"}
          warn={overdueTasks.length > 0}
        />
        <MetricCard
          label="Follow-up Health"
          value={weeklyFollowupHealth === "healthy" ? "Healthy" : weeklyFollowupHealth === "at_risk" ? "At Risk" : "Needs Attention"}
          sub={`${tasksDueThisWeek.length} tasks this week`}
          warn={weeklyFollowupHealth !== "healthy"}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 space-y-4">
          <div className="card p-4">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-semibold text-gray-900">Quick Actions</h2>
            </div>
            <div className="flex flex-wrap gap-2">
              <Link to="/contacts/new" className="btn-primary text-sm">
                Add Contact
              </Link>
              <Link to="/pipeline" className="btn-secondary text-sm">
                View Pipeline
              </Link>
              <Link to="/tasks" className="btn-secondary text-sm">
                Review Tasks
              </Link>
              <Link to="/import-export" className="btn-secondary text-sm">
                Import CSV
              </Link>
            </div>
          </div>

          <div className="card p-4">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-semibold text-gray-900">Recent Activity</h2>
              <Link to="/activity" className="text-xs text-accent-600 hover:text-accent-700 font-medium">
                View all
              </Link>
            </div>
            {recentActivities.length === 0 ? (
              <p className="text-sm text-gray-500">No recent activity</p>
            ) : (
              <div className="space-y-2">
                {recentActivities.map((a) => (
                  <div key={a.id} className="flex items-start gap-2 py-1.5">
                    <ActivityTypeIcon type={a.type} />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm text-gray-700 truncate">{a.summary}</p>
                      <p className="text-xs text-gray-400">{formatRelativeTime(a.occurred_at)}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="space-y-4">
          <div className="card p-4">
            <h2 className="text-sm font-semibold text-gray-900 mb-3">Customer Risk Summary</h2>
            <div className="space-y-2">
              <RiskBar label="High Risk" count={riskSummary.high} total={contacts.length} color="red" />
              <RiskBar label="Medium Risk" count={riskSummary.medium} total={contacts.length} color="yellow" />
              <RiskBar label="Low Risk" count={riskSummary.low} total={contacts.length} color="green" />
            </div>
            <div className="mt-3 pt-3 border-t border-gray-100">
              <Link to="/contacts" className="text-xs text-accent-600 hover:text-accent-700 font-medium">
                View all contacts
              </Link>
            </div>
          </div>

          <div className="card p-4">
            <h2 className="text-sm font-semibold text-gray-900 mb-3">At-Risk Contacts</h2>
            {atRiskContacts.length === 0 ? (
              <p className="text-sm text-gray-500">No at-risk contacts</p>
            ) : (
              <div className="space-y-2">
                {atRiskContacts.slice(0, 4).map((c) => (
                  <Link
                    key={c.id}
                    to="/contacts"
                    className="block text-sm text-gray-700 hover:text-accent-600 truncate"
                  >
                    {c.name}{" "}
                    <span className="text-gray-400">- {c.company}</span>
                  </Link>
                ))}
              </div>
            )}
          </div>

          <div className="card p-4">
            <h2 className="text-sm font-semibold text-gray-900 mb-3">Tasks Due Today</h2>
            {tasksDueToday.length === 0 ? (
              <p className="text-sm text-gray-500">No tasks due today</p>
            ) : (
              <div className="space-y-2">
                {tasksDueToday.map((t) => (
                  <Link
                    key={t.id}
                    to="/tasks"
                    className="block text-sm text-gray-700 hover:text-accent-600 truncate"
                  >
                    {t.title}
                  </Link>
                ))}
              </div>
            )}
            {overdueTasks.length > 0 && (
              <p className="text-xs text-red-600 mt-2">
                {overdueTasks.length} overdue task{overdueTasks.length > 1 ? "s" : ""}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function MetricCard({
  label,
  value,
  sub,
  accent,
  warn,
}: {
  label: string;
  value: string;
  sub: string;
  accent?: boolean;
  warn?: boolean;
}) {
  return (
    <div className="card p-4">
      <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">{label}</p>
      <p
        className={`mt-1 text-2xl font-bold ${
          accent ? "text-accent-600" : warn ? "text-red-600" : "text-gray-900"
        }`}
      >
        {value}
      </p>
      <p className="mt-0.5 text-xs text-gray-400">{sub}</p>
    </div>
  );
}

function RiskBar({
  label,
  count,
  total,
  color,
}: {
  label: string;
  count: number;
  total: number;
  color: "red" | "yellow" | "green";
}) {
  const pct = total > 0 ? (count / total) * 100 : 0;
  const bgClass =
    color === "red"
      ? "bg-red-500"
      : color === "yellow"
      ? "bg-yellow-400"
      : "bg-green-500";
  return (
    <div>
      <div className="flex items-center justify-between text-xs">
        <span className="text-gray-600">{label}</span>
        <span className="font-medium text-gray-900">{count}</span>
      </div>
      <div className="mt-1 h-1.5 bg-gray-100 rounded-full overflow-hidden">
        <div
          className={`h-full ${bgClass} rounded-full transition-all`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

function ActivityTypeIcon({ type }: { type: string }) {
  const cls = "w-4 h-4 flex-shrink-0 mt-0.5";
  const colorCls =
    type === "call"
      ? "text-green-500"
      : type === "email"
      ? "text-blue-500"
      : type === "meeting"
      ? "text-purple-500"
      : type === "task"
      ? "text-yellow-500"
      : "text-gray-500";
  return (
    <span className={`${cls} ${colorCls}`}>
      {type === "call" ? "📞" : type === "email" ? "✉️" : type === "meeting" ? "📅" : type === "task" ? "✓" : "•"}
    </span>
  );
}

function formatRelativeTime(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;
  return `${Math.floor(days / 30)}mo ago`;
}
