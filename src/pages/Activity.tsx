import { useState, useMemo } from "react";
import { Link } from "react-router-dom";
import { useApp } from "../hooks/useAppStore";
import type { ActivityType } from "../types";

const ACTIVITY_TYPES: ActivityType[] = ["call", "email", "meeting", "note", "task"];

export default function Activity() {
  const { getFilteredActivities, getFilteredContacts, getFilteredDeals } = useApp();
  const activities = getFilteredActivities();
  const contacts = getFilteredContacts();
  const deals = getFilteredDeals();

  const [typeFilter, setTypeFilter] = useState<string>("all");

  const filtered = useMemo(() => {
    if (typeFilter === "all") return activities;
    return activities.filter((a) => a.type === typeFilter);
  }, [activities, typeFilter]);

  const sorted = useMemo(() => {
    return [...filtered].sort(
      (a, b) => new Date(b.occurred_at).getTime() - new Date(a.occurred_at).getTime()
    );
  }, [filtered]);

  function getContactName(contactId: string): string {
    const c = contacts.find((c) => c.id === contactId);
    return c ? `${c.name} - ${c.company}` : "";
  }

  function getDealTitle(contactId: string): string {
    const d = deals.find((d) => d.contact_id === contactId);
    return d ? d.title : "";
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 flex-wrap">
        <span className="text-sm font-medium text-gray-700">Filter:</span>
        <button
          onClick={() => setTypeFilter("all")}
          className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
            typeFilter === "all" ? "bg-accent-100 text-accent-700" : "text-gray-600 hover:bg-gray-100"
          }`}
        >
          All
        </button>
        {ACTIVITY_TYPES.map((type) => (
          <button
            key={type}
            onClick={() => setTypeFilter(type)}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors capitalize ${
              typeFilter === type ? "bg-accent-100 text-accent-700" : "text-gray-600 hover:bg-gray-100"
            }`}
          >
            {type === "call" ? "📞" : type === "email" ? "✉️" : type === "meeting" ? "📅" : type === "task" ? "✓" : "•"} {type}
          </button>
        ))}
      </div>

      <div className="card divide-y divide-gray-100">
        {sorted.length === 0 && (
          <div className="py-8 text-center text-sm text-gray-500">No activities match this filter</div>
        )}
        {sorted.map((activity) => {
          const contactName = getContactName(activity.contact_id);
          const dealTitle = getDealTitle(activity.contact_id);

          return (
            <div key={activity.id} className="flex gap-3 px-4 py-3">
              <div className="flex-shrink-0 mt-0.5">
                <ActivityIcon type={activity.type} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm text-gray-900">{activity.summary}</p>
                <div className="flex items-center gap-2 mt-1 text-xs text-gray-400">
                  <span>{formatDate(activity.occurred_at)}</span>
                  {contactName && (
                    <Link to="/contacts" className="text-accent-600 hover:text-accent-700">
                      {contactName}
                    </Link>
                  )}
                  {dealTitle && (
                    <Link to="/pipeline" className="text-accent-600 hover:text-accent-700">
                      {dealTitle}
                    </Link>
                  )}
                </div>
              </div>
              <span className="text-xs text-gray-400 flex-shrink-0">
                {formatRelativeTime(activity.occurred_at)}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function ActivityIcon({ type }: { type: ActivityType }) {
  const bgClass =
    type === "call"
      ? "bg-green-100 text-green-600"
      : type === "email"
      ? "bg-blue-100 text-blue-600"
      : type === "meeting"
      ? "bg-purple-100 text-purple-600"
      : type === "task"
      ? "bg-yellow-100 text-yellow-600"
      : "bg-gray-100 text-gray-600";
  return (
    <span className={`inline-flex items-center justify-center w-7 h-7 rounded-full text-xs font-bold ${bgClass}`}>
      {type[0].toUpperCase()}
    </span>
  );
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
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
