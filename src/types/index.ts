export type Role = "admin" | "manager" | "rep";

export interface Profile {
  id: string;
  full_name: string;
  role: Role;
  team: string;
  avatar_url: string | null;
  created_at: string;
}

export interface Contact {
  id: string;
  owner_id: string;
  owner_name: string;
  team: string;
  name: string;
  company: string;
  email: string;
  phone: string;
  status: "lead" | "active" | "at_risk" | "closed";
  source: string;
  value: number;
  last_contacted_at: string | null;
  next_step: string;
  created_at: string;
  risk_score?: number;
}

export interface Deal {
  id: string;
  owner_id: string;
  contact_id: string;
  title: string;
  company: string;
  stage: "qualified" | "proposal" | "negotiation" | "won" | "lost";
  value: number;
  probability: number;
  next_step: string;
  close_date: string | null;
  created_at: string;
}

export interface Task {
  id: string;
  owner_id: string;
  contact_id: string;
  title: string;
  due_date: string | null;
  priority: "low" | "medium" | "high";
  status: "open" | "completed";
  created_at: string;
}

export interface Activity {
  id: string;
  owner_id: string;
  contact_id: string;
  type: "call" | "email" | "meeting" | "note" | "task";
  summary: string;
  occurred_at: string;
}

export type ContactStatus = Contact["status"];
export type DealStage = Deal["stage"];
export type TaskPriority = Task["priority"];
export type TaskStatus = Task["status"];
export type ActivityType = Activity["type"];
