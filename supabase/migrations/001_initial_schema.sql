-- OpsPilot CRM: Initial Schema
-- Creates tables, indexes, RLS policies for a B2B service team CRM

-- Profiles table
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text,
  role text CHECK (role IN ('admin', 'manager', 'rep')),
  team text,
  avatar_url text,
  created_at timestamptz DEFAULT now()
);

-- Contacts table
CREATE TABLE IF NOT EXISTS contacts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  owner_name text,
  team text,
  name text NOT NULL,
  company text NOT NULL,
  email text,
  phone text,
  status text CHECK (status IN ('lead', 'active', 'at_risk', 'closed')),
  source text,
  value numeric DEFAULT 0,
  last_contacted_at date,
  next_step text,
  created_at timestamptz DEFAULT now()
);

-- Deals table
CREATE TABLE IF NOT EXISTS deals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  contact_id uuid REFERENCES contacts(id) ON DELETE CASCADE,
  title text NOT NULL,
  company text NOT NULL,
  stage text CHECK (stage IN ('qualified', 'proposal', 'negotiation', 'won', 'lost')),
  value numeric DEFAULT 0,
  probability integer DEFAULT 50,
  next_step text,
  close_date date,
  created_at timestamptz DEFAULT now()
);

-- Tasks table
CREATE TABLE IF NOT EXISTS tasks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  contact_id uuid REFERENCES contacts(id) ON DELETE SET NULL,
  title text NOT NULL,
  due_date date,
  priority text CHECK (priority IN ('low', 'medium', 'high')),
  status text CHECK (status IN ('open', 'completed')),
  created_at timestamptz DEFAULT now()
);

-- Activities table
CREATE TABLE IF NOT EXISTS activities (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  contact_id uuid REFERENCES contacts(id) ON DELETE SET NULL,
  type text CHECK (type IN ('call', 'email', 'meeting', 'note', 'task')),
  summary text NOT NULL,
  occurred_at timestamptz DEFAULT now()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_contacts_owner_id ON contacts(owner_id);
CREATE INDEX IF NOT EXISTS idx_contacts_status ON contacts(status);
CREATE INDEX IF NOT EXISTS idx_contacts_company ON contacts(company);
CREATE INDEX IF NOT EXISTS idx_deals_owner_id ON deals(owner_id);
CREATE INDEX IF NOT EXISTS idx_deals_stage ON deals(stage);
CREATE INDEX IF NOT EXISTS idx_tasks_owner_id ON tasks(owner_id);
CREATE INDEX IF NOT EXISTS idx_tasks_status ON tasks(status);
CREATE INDEX IF NOT EXISTS idx_tasks_due_date ON tasks(due_date);
CREATE INDEX IF NOT EXISTS idx_activities_owner_id ON activities(owner_id);
CREATE INDEX IF NOT EXISTS idx_activities_occurred_at ON activities(occurred_at);

-- Enable RLS
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE contacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE deals ENABLE ROW LEVEL SECURITY;
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE activities ENABLE ROW LEVEL SECURITY;

-- RLS Policies: profiles
CREATE POLICY "Users can select own profile" ON profiles
  FOR SELECT USING (id = auth.uid());

CREATE POLICY "Users can update own profile" ON profiles
  FOR UPDATE USING (id = auth.uid());

-- RLS Policies: contacts
CREATE POLICY "Users can select own contacts" ON contacts
  FOR SELECT USING (owner_id = auth.uid());

CREATE POLICY "Users can insert own contacts" ON contacts
  FOR INSERT WITH CHECK (owner_id = auth.uid());

CREATE POLICY "Users can update own contacts" ON contacts
  FOR UPDATE USING (owner_id = auth.uid());

CREATE POLICY "Users can delete own contacts" ON contacts
  FOR DELETE USING (owner_id = auth.uid());

-- RLS Policies: deals
CREATE POLICY "Users can select own deals" ON deals
  FOR SELECT USING (owner_id = auth.uid());

CREATE POLICY "Users can insert own deals" ON deals
  FOR INSERT WITH CHECK (owner_id = auth.uid());

CREATE POLICY "Users can update own deals" ON deals
  FOR UPDATE USING (owner_id = auth.uid());

CREATE POLICY "Users can delete own deals" ON deals
  FOR DELETE USING (owner_id = auth.uid());

-- RLS Policies: tasks
CREATE POLICY "Users can select own tasks" ON tasks
  FOR SELECT USING (owner_id = auth.uid());

CREATE POLICY "Users can insert own tasks" ON tasks
  FOR INSERT WITH CHECK (owner_id = auth.uid());

CREATE POLICY "Users can update own tasks" ON tasks
  FOR UPDATE USING (owner_id = auth.uid());

CREATE POLICY "Users can delete own tasks" ON tasks
  FOR DELETE USING (owner_id = auth.uid());

-- RLS Policies: activities
CREATE POLICY "Users can select own activities" ON activities
  FOR SELECT USING (owner_id = auth.uid());

CREATE POLICY "Users can insert own activities" ON activities
  FOR INSERT WITH CHECK (owner_id = auth.uid());

CREATE POLICY "Users can update own activities" ON activities
  FOR UPDATE USING (owner_id = auth.uid());

CREATE POLICY "Users can delete own activities" ON activities
  FOR DELETE USING (owner_id = auth.uid());
