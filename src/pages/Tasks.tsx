import { useState, useMemo } from "react";
import { useApp } from "../hooks/useAppStore";
import type { TaskPriority, TaskStatus } from "../types";

type TaskFilter = "all" | "overdue" | "today" | "upcoming" | "completed";

export default function Tasks() {
  const { getFilteredTasks, completeTask, reopenTask, addTask, currentUserId, currentRole } = useApp();
  const allTasks = getFilteredTasks();
  const [filter, setFilter] = useState<TaskFilter>("all");
  const [showForm, setShowForm] = useState(false);

  const today = new Date().toISOString().split("T")[0];

  const filtered = useMemo(() => {
    switch (filter) {
      case "overdue":
        return allTasks.filter((t) => t.status === "open" && t.due_date && t.due_date < today);
      case "today":
        return allTasks.filter((t) => t.status === "open" && t.due_date === today);
      case "upcoming":
        return allTasks.filter((t) => t.status === "open" && t.due_date && t.due_date > today);
      case "completed":
        return allTasks.filter((t) => t.status === "completed");
      default:
        return allTasks;
    }
  }, [allTasks, filter, today]);

  const overdueCount = allTasks.filter((t) => t.status === "open" && t.due_date && t.due_date < today).length;
  const todayCount = allTasks.filter((t) => t.status === "open" && t.due_date === today).length;
  const upcomingCount = allTasks.filter((t) => t.status === "open" && t.due_date && t.due_date > today).length;
  const completedCount = allTasks.filter((t) => t.status === "completed").length;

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

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex gap-1">
          {([
            { key: "all", label: "All", count: allTasks.length },
            { key: "overdue", label: "Overdue", count: overdueCount },
            { key: "today", label: "Today", count: todayCount },
            { key: "upcoming", label: "Upcoming", count: upcomingCount },
            { key: "completed", label: "Completed", count: completedCount },
          ] as const).map((f) => (
            <button
              key={f.key}
              onClick={() => setFilter(f.key)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                filter === f.key
                  ? "bg-accent-100 text-accent-700"
                  : "text-gray-600 hover:bg-gray-100"
              }`}
            >
              {f.label} ({f.count})
            </button>
          ))}
        </div>
        <button onClick={() => setShowForm(!showForm)} className="btn-primary text-sm">
          {showForm ? "Cancel" : "Add Task"}
        </button>
      </div>

      {showForm && (
        <NewTaskForm
          onAdd={(task) => {
            addTask({
              ...task,
              owner_id: OWNER_IDS_MAP[currentRole] || currentUserId,
            });
            setShowForm(false);
          }}
        />
      )}

      <div className="card divide-y divide-gray-100">
        {filtered.length === 0 && (
          <div className="py-8 text-center text-sm text-gray-500">No tasks match this filter</div>
        )}
        {filtered.map((task) => {
          const isOverdue = task.status === "open" && task.due_date && task.due_date < today;
          return (
            <div
              key={task.id}
              className={`flex items-center gap-3 px-4 py-3 ${isOverdue ? "bg-red-50" : ""}`}
            >
              <button
                onClick={() =>
                  task.status === "open" ? completeTask(task.id) : reopenTask(task.id)
                }
                className={`w-5 h-5 rounded border-2 flex items-center justify-center flex-shrink-0 transition-colors ${
                  task.status === "completed"
                    ? "bg-green-500 border-green-500 text-white"
                    : "border-gray-300 hover:border-accent-400"
                }`}
                aria-label={task.status === "open" ? "Complete task" : "Reopen task"}
              >
                {task.status === "completed" && (
                  <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" strokeWidth={3} stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                  </svg>
                )}
              </button>
              <div className="flex-1 min-w-0">
                <p
                  className={`text-sm ${
                    task.status === "completed" ? "line-through text-gray-400" : "text-gray-900"
                  }`}
                >
                  {task.title}
                </p>
                <p className="text-xs text-gray-400 mt-0.5">
                  {task.due_date && `Due: ${task.due_date}`}
                  {isOverdue && <span className="text-red-600 ml-1 font-medium">Overdue</span>}
                </p>
              </div>
              <span className={`badge-${task.priority}`}>{task.priority}</span>
              <span className={`badge-${task.status}`}>{task.status}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function NewTaskForm({ onAdd }: { onAdd: (task: Omit<import("../types").Task, "id" | "created_at" | "owner_id">) => void }) {
  const [title, setTitle] = useState("");
  const [dueDate, setDueDate] = useState(new Date().toISOString().split("T")[0]);
  const [priority, setPriority] = useState<TaskPriority>("medium");
  const [contactId, setContactId] = useState("");

  const { getFilteredContacts } = useApp();
  const contacts = getFilteredContacts();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAdd({
      title,
      due_date: dueDate || null,
      priority,
      status: "open",
      contact_id: contactId || "",
    });
  };

  return (
    <div className="card p-4">
      <form onSubmit={handleSubmit} className="flex flex-wrap items-end gap-3">
        <div className="flex-1 min-w-[200px]">
          <label className="block text-sm font-medium text-gray-700 mb-1" htmlFor="task-title">Task Title</label>
          <input id="task-title" required className="input-field" value={title} onChange={(e) => setTitle(e.target.value)} />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1" htmlFor="task-due">Due Date</label>
          <input id="task-due" type="date" className="input-field" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1" htmlFor="task-priority">Priority</label>
          <select id="task-priority" className="select-field" value={priority} onChange={(e) => setPriority(e.target.value as TaskPriority)}>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
        </div>
        <div className="min-w-[160px]">
          <label className="block text-sm font-medium text-gray-700 mb-1" htmlFor="task-contact">Contact</label>
          <select id="task-contact" className="select-field" value={contactId} onChange={(e) => setContactId(e.target.value)}>
            <option value="">None</option>
            {contacts.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>
        <button type="submit" className="btn-primary text-sm">Add Task</button>
      </form>
    </div>
  );
}
