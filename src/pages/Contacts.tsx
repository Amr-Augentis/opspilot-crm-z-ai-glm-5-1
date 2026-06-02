import { useState, useMemo } from "react";
import { Link, useLocation } from "react-router-dom";
import { useApp } from "../hooks/useAppStore";
import type { Contact, ContactStatus } from "../types";

const STATUS_OPTIONS: ContactStatus[] = ["lead", "active", "at_risk", "closed"];
const SOURCE_OPTIONS = ["referral", "website", "outbound", "event", "partner", "other"];
const RISK_OPTIONS = ["high", "medium", "low"] as const;

export default function Contacts() {
  const location = useLocation();
  const isNewPage = location.pathname === "/contacts/new";
  const { getFilteredContacts, addContact, currentUserId, currentRole } = useApp();

  const allContacts = getFilteredContacts();

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [ownerFilter, setOwnerFilter] = useState<string>("all");
  const [riskFilter, setRiskFilter] = useState<string>("all");
  const [sourceFilter, setSourceFilter] = useState<string>("all");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    return allContacts.filter((c) => {
      if (search && !c.name.toLowerCase().includes(search.toLowerCase()) && !c.company.toLowerCase().includes(search.toLowerCase()) && !c.email.toLowerCase().includes(search.toLowerCase())) return false;
      if (statusFilter !== "all" && c.status !== statusFilter) return false;
      if (ownerFilter !== "all" && c.owner_name !== ownerFilter) return false;
      if (sourceFilter !== "all" && c.source !== sourceFilter) return false;
      if (riskFilter === "high" && (c.risk_score ?? 0) < 60) return false;
      if (riskFilter === "medium" && ((c.risk_score ?? 0) < 30 || (c.risk_score ?? 0) >= 60)) return false;
      if (riskFilter === "low" && (c.risk_score ?? 0) >= 30) return false;
      return true;
    });
  }, [allContacts, search, statusFilter, ownerFilter, riskFilter, sourceFilter]);

  const selected = selectedId ? allContacts.find((c) => c.id === selectedId) : null;

  const owners = useMemo(() => {
    const set = new Set(allContacts.map((c) => c.owner_name));
    return Array.from(set).sort();
  }, [allContacts]);

  const clearFilters = () => {
    setSearch("");
    setStatusFilter("all");
    setOwnerFilter("all");
    setRiskFilter("all");
    setSourceFilter("all");
  };

  const hasFilters = search || statusFilter !== "all" || ownerFilter !== "all" || riskFilter !== "all" || sourceFilter !== "all";

  if (isNewPage) {
    return <NewContactForm />;
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 flex-wrap">
        <input
          type="search"
          placeholder="Search contacts..."
          className="input-field max-w-xs"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          aria-label="Search contacts"
        />
        <select className="select-field w-auto" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} aria-label="Filter by status">
          <option value="all">All Statuses</option>
          {STATUS_OPTIONS.map((s) => <option key={s} value={s}>{s.replace("_", " ")}</option>)}
        </select>
        <select className="select-field w-auto" value={ownerFilter} onChange={(e) => setOwnerFilter(e.target.value)} aria-label="Filter by owner">
          <option value="all">All Owners</option>
          {owners.map((o) => <option key={o} value={o}>{o}</option>)}
        </select>
        <select className="select-field w-auto" value={riskFilter} onChange={(e) => setRiskFilter(e.target.value)} aria-label="Filter by risk">
          <option value="all">All Risk Levels</option>
          <option value="high">High Risk</option>
          <option value="medium">Medium Risk</option>
          <option value="low">Low Risk</option>
        </select>
        <select className="select-field w-auto" value={sourceFilter} onChange={(e) => setSourceFilter(e.target.value)} aria-label="Filter by source">
          <option value="all">All Sources</option>
          {SOURCE_OPTIONS.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        {hasFilters && (
          <button onClick={clearFilters} className="btn-ghost text-xs">Clear filters</button>
        )}
      </div>

      <div className="flex gap-4">
        <div className={`flex-1 min-w-0 ${selected ? "hidden lg:block" : ""}`}>
          <div className="card overflow-hidden">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Name</th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase hidden sm:table-cell">Company</th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase hidden md:table-cell">Status</th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase hidden lg:table-cell">Value</th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase hidden lg:table-cell">Risk</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filtered.map((c) => (
                  <tr
                    key={c.id}
                    onClick={() => setSelectedId(c.id)}
                    className={`cursor-pointer hover:bg-gray-50 transition-colors ${
                      selectedId === c.id ? "bg-accent-50" : ""
                    }`}
                  >
                    <td className="px-4 py-2.5">
                      <p className="text-sm font-medium text-gray-900">{c.name}</p>
                      <p className="text-xs text-gray-500">{c.email}</p>
                    </td>
                    <td className="px-4 py-2.5 text-sm text-gray-700 hidden sm:table-cell">{c.company}</td>
                    <td className="px-4 py-2.5 hidden md:table-cell">
                      <span className={`badge-${c.status}`}>{c.status.replace("_", " ")}</span>
                    </td>
                    <td className="px-4 py-2.5 text-sm text-gray-700 hidden lg:table-cell">
                      ${c.value.toLocaleString()}
                    </td>
                    <td className="px-4 py-2.5 hidden lg:table-cell">
                      <RiskBadge score={c.risk_score ?? 0} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filtered.length === 0 && (
              <div className="py-8 text-center text-sm text-gray-500">No contacts match filters</div>
            )}
          </div>
          <p className="mt-2 text-xs text-gray-400">{filtered.length} contact{filtered.length !== 1 ? "s" : ""}</p>
        </div>

        {selected && (
          <div className="w-full lg:w-96 flex-shrink-0">
            <ContactDetail contact={selected} onClose={() => setSelectedId(null)} />
          </div>
        )}
      </div>
    </div>
  );
}

function ContactDetail({ contact, onClose }: { contact: Contact; onClose: () => void }) {
  const { getFilteredDeals, getFilteredTasks, getFilteredActivities } = useApp();
  const deals = getFilteredDeals().filter((d) => d.contact_id === contact.id);
  const tasks = getFilteredTasks().filter((t) => t.contact_id === contact.id);
  const acts = getFilteredActivities().filter((a) => a.contact_id === contact.id).slice(0, 5);

  return (
    <div className="card p-4 space-y-4">
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-base font-semibold text-gray-900">{contact.name}</h2>
          <p className="text-sm text-gray-500">{contact.company}</p>
        </div>
        <button onClick={onClose} className="btn-ghost text-xs" aria-label="Close detail panel">
          Close
        </button>
      </div>

      <div className="grid grid-cols-2 gap-2 text-sm">
        <div><span className="text-gray-500">Email:</span> <span className="text-gray-900">{contact.email || "—"}</span></div>
        <div><span className="text-gray-500">Phone:</span> <span className="text-gray-900">{contact.phone || "—"}</span></div>
        <div><span className="text-gray-500">Status:</span> <span className={`badge-${contact.status}`}>{contact.status.replace("_", " ")}</span></div>
        <div><span className="text-gray-500">Value:</span> <span className="text-gray-900">${contact.value.toLocaleString()}</span></div>
        <div><span className="text-gray-500">Source:</span> <span className="text-gray-900 capitalize">{contact.source}</span></div>
        <div><span className="text-gray-500">Owner:</span> <span className="text-gray-900">{contact.owner_name}</span></div>
        <div><span className="text-gray-500">Last Contact:</span> <span className="text-gray-900">{contact.last_contacted_at || "—"}</span></div>
        <div><span className="text-gray-500">Risk:</span> <RiskBadge score={contact.risk_score ?? 0} /></div>
      </div>

      {contact.next_step && (
        <div className="text-sm">
          <span className="text-gray-500">Next Step:</span>{" "}
          <span className="text-gray-900">{contact.next_step}</span>
        </div>
      )}

      {deals.length > 0 && (
        <div>
          <h3 className="text-xs font-semibold text-gray-500 uppercase mb-1">Deals</h3>
          <div className="space-y-1">
            {deals.map((d) => (
              <div key={d.id} className="flex items-center justify-between text-sm">
                <span className="text-gray-700 truncate">{d.title}</span>
                <span className={`badge-${d.stage} ml-2`}>{d.stage}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {tasks.length > 0 && (
        <div>
          <h3 className="text-xs font-semibold text-gray-500 uppercase mb-1">Tasks</h3>
          <div className="space-y-1">
            {tasks.slice(0, 5).map((t) => (
              <div key={t.id} className="flex items-center justify-between text-sm">
                <span className={`truncate ${t.status === "completed" ? "line-through text-gray-400" : "text-gray-700"}`}>
                  {t.title}
                </span>
                <span className={`badge-${t.status} ml-2`}>{t.status}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {acts.length > 0 && (
        <div>
          <h3 className="text-xs font-semibold text-gray-500 uppercase mb-1">Recent Activity</h3>
          <div className="space-y-1">
            {acts.map((a) => (
              <p key={a.id} className="text-sm text-gray-600 truncate">{a.summary}</p>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function RiskBadge({ score }: { score: number }) {
  const cls = score >= 60 ? "bg-red-100 text-red-800" : score >= 30 ? "bg-yellow-100 text-yellow-800" : "bg-green-100 text-green-800";
  return (
    <span className={`badge ${cls}`}>
      {score}
    </span>
  );
}

function NewContactForm() {
  const { addContact, currentUserId, currentRole } = useApp();
  const OWNER_IDS_MAP: Record<string, string> = {
    admin: "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
    manager: "b2c3d4e5-f6a7-8901-bcde-f12345678901",
    rep: "c3d4e5f6-a7b8-9012-cdef-123456789012",
  };
  const OWNER_NAMES_MAP: Record<string, string> = {
    admin: "Alex Rivera",
    manager: "Jordan Kim",
    rep: "Sam Chen",
  };

  const [form, setForm] = useState({
    name: "",
    company: "",
    email: "",
    phone: "",
    status: "lead" as ContactStatus,
    source: "website",
    value: 0,
    next_step: "",
    last_contacted_at: new Date().toISOString().split("T")[0],
  });
  const [saved, setSaved] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    addContact({
      owner_id: OWNER_IDS_MAP[currentRole] || currentUserId,
      owner_name: OWNER_NAMES_MAP[currentRole] || "Current User",
      team: currentRole === "admin" ? "leadership" : "growth",
      name: form.name,
      company: form.company,
      email: form.email,
      phone: form.phone,
      status: form.status,
      source: form.source,
      value: form.value,
      next_step: form.next_step,
      last_contacted_at: form.last_contacted_at || null,
    });
    setSaved(true);
  };

  if (saved) {
    return (
      <div className="card p-6 max-w-lg mx-auto text-center">
        <p className="text-sm font-medium text-green-700">Contact created successfully</p>
        <Link to="/contacts" className="btn-primary mt-4 inline-block text-sm">View Contacts</Link>
      </div>
    );
  }

  return (
    <div className="max-w-lg mx-auto">
      <div className="card p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">New Contact</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1" htmlFor="contact-name">Name *</label>
            <input id="contact-name" required className="input-field" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1" htmlFor="contact-company">Company *</label>
            <input id="contact-company" required className="input-field" value={form.company} onChange={(e) => setForm((f) => ({ ...f, company: e.target.value }))} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1" htmlFor="contact-email">Email</label>
              <input id="contact-email" type="email" className="input-field" value={form.email} onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1" htmlFor="contact-phone">Phone</label>
              <input id="contact-phone" className="input-field" value={form.phone} onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1" htmlFor="contact-status">Status</label>
              <select id="contact-status" className="select-field" value={form.status} onChange={(e) => setForm((f) => ({ ...f, status: e.target.value as ContactStatus }))}>
                {STATUS_OPTIONS.map((s) => <option key={s} value={s}>{s.replace("_", " ")}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1" htmlFor="contact-source">Source</label>
              <select id="contact-source" className="select-field" value={form.source} onChange={(e) => setForm((f) => ({ ...f, source: e.target.value }))}>
                {SOURCE_OPTIONS.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1" htmlFor="contact-value">Value ($)</label>
              <input id="contact-value" type="number" className="input-field" value={form.value} onChange={(e) => setForm((f) => ({ ...f, value: Number(e.target.value) }))} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1" htmlFor="contact-last-contacted">Last Contacted</label>
              <input id="contact-last-contacted" type="date" className="input-field" value={form.last_contacted_at} onChange={(e) => setForm((f) => ({ ...f, last_contacted_at: e.target.value }))} />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1" htmlFor="contact-next-step">Next Step</label>
            <input id="contact-next-step" className="input-field" value={form.next_step} onChange={(e) => setForm((f) => ({ ...f, next_step: e.target.value }))} />
          </div>
          <div className="flex gap-3 pt-2">
            <button type="submit" className="btn-primary text-sm">Create Contact</button>
            <Link to="/contacts" className="btn-secondary text-sm">Cancel</Link>
          </div>
        </form>
      </div>
    </div>
  );
}
