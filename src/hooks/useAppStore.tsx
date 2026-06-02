import { createContext, useContext, useState, useCallback, type ReactNode } from "react";
import type { Contact, Deal, Task, Activity, Role, Profile } from "../types";
import {
  DEMO_CONTACTS,
  DEMO_DEALS,
  DEMO_TASKS,
  DEMO_ACTIVITIES,
  DEMO_PROFILES,
  OWNER_IDS,
} from "../data/sample";

interface AppState {
  currentRole: Role;
  currentUserId: string;
  contacts: Contact[];
  deals: Deal[];
  tasks: Task[];
  activities: Activity[];
  profiles: Profile[];
  setCurrentRole: (role: Role) => void;
  addContact: (contact: Omit<Contact, "id" | "created_at" | "risk_score">) => void;
  updateContact: (id: string, updates: Partial<Contact>) => void;
  addDeal: (deal: Omit<Deal, "id" | "created_at">) => void;
  moveDealStage: (dealId: string, stage: Deal["stage"]) => void;
  addTask: (task: Omit<Task, "id" | "created_at">) => void;
  completeTask: (taskId: string) => void;
  reopenTask: (taskId: string) => void;
  importContacts: (contacts: Omit<Contact, "id" | "created_at" | "risk_score">[]) => void;
  getFilteredContacts: () => Contact[];
  getFilteredDeals: () => Deal[];
  getFilteredTasks: () => Task[];
  getFilteredActivities: () => Activity[];
  calculateRiskScore: (contact: Contact) => number;
}

const AppContext = createContext<AppState | null>(null);

function getOwnerIdForRole(role: Role): string {
  switch (role) {
    case "admin":
      return OWNER_IDS.admin;
    case "manager":
      return OWNER_IDS.manager;
    case "rep":
      return OWNER_IDS.rep1;
  }
}

function computeRiskScore(contact: Contact): number {
  let score = 0;
  if (contact.status === "at_risk") score += 40;
  else if (contact.status === "lead") score += 20;
  else if (contact.status === "closed") score += 10;
  if (contact.value < 20000) score += 10;
  else if (contact.value > 80000) score += 20;
  if (contact.last_contacted_at) {
    const daysSince = Math.floor(
      (Date.now() - new Date(contact.last_contacted_at).getTime()) / 86400000
    );
    if (daysSince > 21) score += 30;
    else if (daysSince > 14) score += 20;
    else if (daysSince > 7) score += 10;
  } else {
    score += 30;
  }
  return Math.min(score, 100);
}

let nextId = 1000;
function genId(): string {
  return `gen_${++nextId}`;
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [currentRole, setCurrentRoleState] = useState<Role>("admin");
  const [contacts, setContacts] = useState<Contact[]>(DEMO_CONTACTS);
  const [deals, setDeals] = useState<Deal[]>(DEMO_DEALS);
  const [tasks, setTasks] = useState<Task[]>(DEMO_TASKS);
  const [activities, setActivities] = useState<Activity[]>(DEMO_ACTIVITIES);

  const currentUserId = getOwnerIdForRole(currentRole);

  const setCurrentRole = useCallback((role: Role) => {
    setCurrentRoleState(role);
  }, []);

  const filterByRole = useCallback(
    <T extends { owner_id: string }>(items: T[]): T[] => {
      if (currentRole === "admin") return items;
      if (currentRole === "manager") {
        return items.filter(
          (i) =>
            i.owner_id === OWNER_IDS.manager ||
            i.owner_id === OWNER_IDS.rep1 ||
            i.owner_id === OWNER_IDS.rep2
        );
      }
      return items.filter((i) => i.owner_id === currentUserId);
    },
    [currentRole, currentUserId]
  );

  const addContact = useCallback(
    (contact: Omit<Contact, "id" | "created_at" | "risk_score">) => {
      const newContact: Contact = {
        ...contact,
        id: genId(),
        created_at: new Date().toISOString(),
      };
      newContact.risk_score = computeRiskScore(newContact);
      setContacts((prev) => [...prev, newContact]);
      setActivities((prev) => [
        {
          id: genId(),
          owner_id: contact.owner_id,
          contact_id: newContact.id,
          type: "note",
          summary: `Created contact: ${contact.name} at ${contact.company}`,
          occurred_at: new Date().toISOString(),
        },
        ...prev,
      ]);
    },
    []
  );

  const updateContact = useCallback(
    (id: string, updates: Partial<Contact>) => {
      setContacts((prev) =>
        prev.map((c) => (c.id === id ? { ...c, ...updates } : c))
      );
    },
    []
  );

  const addDeal = useCallback(
    (deal: Omit<Deal, "id" | "created_at">) => {
      setDeals((prev) => [
        ...prev,
        { ...deal, id: genId(), created_at: new Date().toISOString() },
      ]);
    },
    []
  );

  const moveDealStage = useCallback((dealId: string, stage: Deal["stage"]) => {
    setDeals((prev) =>
      prev.map((d) => (d.id === dealId ? { ...d, stage } : d))
    );
    const deal = deals.find((d) => d.id === dealId);
    if (deal) {
      setActivities((prev) => [
        {
          id: genId(),
          owner_id: deal.owner_id,
          contact_id: deal.contact_id,
          type: "note",
          summary: `Moved deal "${deal.title}" to ${stage}`,
          occurred_at: new Date().toISOString(),
        },
        ...prev,
      ]);
    }
  }, [deals]);

  const addTask = useCallback(
    (task: Omit<Task, "id" | "created_at">) => {
      setTasks((prev) => [
        ...prev,
        { ...task, id: genId(), created_at: new Date().toISOString() },
      ]);
    },
    []
  );

  const completeTask = useCallback((taskId: string) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, status: "completed" as const } : t))
    );
    const task = tasks.find((t) => t.id === taskId);
    if (task) {
      setActivities((prev) => [
        {
          id: genId(),
          owner_id: task.owner_id,
          contact_id: task.contact_id,
          type: "task",
          summary: `Completed task: ${task.title}`,
          occurred_at: new Date().toISOString(),
        },
        ...prev,
      ]);
    }
  }, [tasks]);

  const reopenTask = useCallback((taskId: string) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, status: "open" as const } : t))
    );
  }, []);

  const importContacts = useCallback(
    (newContacts: Omit<Contact, "id" | "created_at" | "risk_score">[]) => {
      const mapped: Contact[] = newContacts.map((c) => {
        const contact: Contact = {
          ...c,
          id: genId(),
          created_at: new Date().toISOString(),
        };
        contact.risk_score = computeRiskScore(contact);
        return contact;
      });
      setContacts((prev) => [...prev, ...mapped]);
    },
    []
  );

  const getFilteredContacts = useCallback(() => {
    return filterByRole(contacts).map((c) => ({
      ...c,
      risk_score: computeRiskScore(c),
    }));
  }, [contacts, filterByRole]);

  const getFilteredDeals = useCallback(() => {
    return filterByRole(deals);
  }, [deals, filterByRole]);

  const getFilteredTasks = useCallback(() => {
    return filterByRole(tasks);
  }, [tasks, filterByRole]);

  const getFilteredActivities = useCallback(() => {
    return filterByRole(activities);
  }, [activities, filterByRole]);

  const calculateRiskScore = useCallback((contact: Contact) => {
    return computeRiskScore(contact);
  }, []);

  const value: AppState = {
    currentRole,
    currentUserId,
    contacts,
    deals,
    tasks,
    activities,
    profiles: DEMO_PROFILES,
    setCurrentRole,
    addContact,
    updateContact,
    addDeal,
    moveDealStage,
    addTask,
    completeTask,
    reopenTask,
    importContacts,
    getFilteredContacts,
    getFilteredDeals,
    getFilteredTasks,
    getFilteredActivities,
    calculateRiskScore,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppState {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}
