-- ============================================================
-- BuildFlow AI — PostgreSQL Database Schema
-- Multi-tenant SaaS for remodeling companies
-- ============================================================

-- Extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================================
-- COMPANIES (Tenants)
-- ============================================================
CREATE TABLE companies (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name            TEXT NOT NULL,
  slug            TEXT UNIQUE NOT NULL,
  logo_url        TEXT,
  website         TEXT,
  phone           TEXT,
  email           TEXT,
  address_street  TEXT,
  address_city    TEXT,
  address_state   TEXT,
  address_zip     TEXT,
  address_country TEXT DEFAULT 'US',
  timezone        TEXT NOT NULL DEFAULT 'America/Chicago',
  currency        TEXT NOT NULL DEFAULT 'USD',
  plan            TEXT NOT NULL DEFAULT 'starter' CHECK (plan IN ('starter', 'pro', 'enterprise')),
  plan_expires_at TIMESTAMPTZ,
  settings        JSONB NOT NULL DEFAULT '{}',
  is_active       BOOLEAN NOT NULL DEFAULT true,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_companies_slug ON companies(slug);

-- ============================================================
-- USERS
-- ============================================================
CREATE TABLE users (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  company_id    UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  email         TEXT UNIQUE NOT NULL,
  name          TEXT NOT NULL,
  password_hash TEXT,
  avatar_url    TEXT,
  role          TEXT NOT NULL DEFAULT 'sales' CHECK (role IN ('owner', 'admin', 'manager', 'sales', 'designer', 'installer', 'viewer')),
  title         TEXT,
  phone         TEXT,
  is_active     BOOLEAN NOT NULL DEFAULT true,
  email_verified BOOLEAN NOT NULL DEFAULT false,
  last_seen_at  TIMESTAMPTZ,
  settings      JSONB NOT NULL DEFAULT '{}',
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_users_company_id ON users(company_id);
CREATE INDEX idx_users_email ON users(email);

-- OAuth accounts
CREATE TABLE accounts (
  id                TEXT PRIMARY KEY,
  user_id           UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  type              TEXT NOT NULL,
  provider          TEXT NOT NULL,
  provider_account_id TEXT NOT NULL,
  access_token      TEXT,
  refresh_token     TEXT,
  expires_at        BIGINT,
  token_type        TEXT,
  scope             TEXT,
  id_token          TEXT,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(provider, provider_account_id)
);

-- ============================================================
-- CUSTOMERS
-- ============================================================
CREATE TABLE customers (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  company_id      UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  first_name      TEXT NOT NULL,
  last_name       TEXT NOT NULL,
  email           TEXT,
  phone           TEXT,
  alt_phone       TEXT,
  address_street  TEXT,
  address_city    TEXT,
  address_state   TEXT,
  address_zip     TEXT,
  address_country TEXT DEFAULT 'US',
  source          TEXT NOT NULL DEFAULT 'other',
  tags            TEXT[] NOT NULL DEFAULT '{}',
  notes           TEXT,
  avatar_url      TEXT,
  is_archived     BOOLEAN NOT NULL DEFAULT false,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_customers_company_id ON customers(company_id);
CREATE INDEX idx_customers_email ON customers(company_id, email);
CREATE INDEX idx_customers_name ON customers(company_id, last_name, first_name);

-- ============================================================
-- LEADS / OPPORTUNITIES
-- ============================================================
CREATE TABLE leads (
  id                  UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  company_id          UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  customer_id         UUID NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
  assigned_to_id      UUID REFERENCES users(id) ON DELETE SET NULL,

  title               TEXT NOT NULL,
  project_type        TEXT NOT NULL CHECK (project_type IN ('cabinet','closet','kitchen','bathroom','whole_home','garage','office','laundry')),
  stage               TEXT NOT NULL DEFAULT 'new_lead',
  priority            TEXT NOT NULL DEFAULT 'medium' CHECK (priority IN ('urgent','high','medium','low')),
  source              TEXT NOT NULL DEFAULT 'other',
  tags                TEXT[] NOT NULL DEFAULT '{}',

  -- Address (project location, may differ from customer)
  address_street      TEXT,
  address_city        TEXT,
  address_state       TEXT,
  address_zip         TEXT,

  -- Project details
  description         TEXT,
  room_count          INTEGER,
  square_footage      NUMERIC(8,2),
  estimated_value     NUMERIC(10,2),
  probability         INTEGER CHECK (probability BETWEEN 0 AND 100),

  -- AI
  ai_score            INTEGER CHECK (ai_score BETWEEN 0 AND 100),
  ai_score_reason     TEXT,
  ai_score_updated_at TIMESTAMPTZ,

  -- Financials
  quote_amount        NUMERIC(10,2),
  quote_sent_at       TIMESTAMPTZ,
  deposit_amount      NUMERIC(10,2),
  deposit_paid_at     TIMESTAMPTZ,

  -- Key dates
  expected_close_date DATE,
  measure_date        DATE,
  order_date          DATE,
  install_date        DATE,
  completed_at        TIMESTAMPTZ,
  lost_at             TIMESTAMPTZ,
  lost_reason         TEXT,

  -- Tracking
  stage_updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  last_activity_at    TIMESTAMPTZ,
  next_follow_up_at   TIMESTAMPTZ,

  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_leads_company_id ON leads(company_id);
CREATE INDEX idx_leads_customer_id ON leads(customer_id);
CREATE INDEX idx_leads_stage ON leads(company_id, stage);
CREATE INDEX idx_leads_assigned ON leads(assigned_to_id);
CREATE INDEX idx_leads_created ON leads(company_id, created_at DESC);
CREATE INDEX idx_leads_ai_score ON leads(company_id, ai_score DESC);

-- ============================================================
-- ACTIVITIES
-- ============================================================
CREATE TABLE activities (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  lead_id         UUID NOT NULL REFERENCES leads(id) ON DELETE CASCADE,
  company_id      UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  user_id         UUID REFERENCES users(id) ON DELETE SET NULL,
  type            TEXT NOT NULL,
  title           TEXT NOT NULL,
  description     TEXT,
  metadata        JSONB,
  is_ai_generated BOOLEAN NOT NULL DEFAULT false,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_activities_lead_id ON activities(lead_id, created_at DESC);
CREATE INDEX idx_activities_company_id ON activities(company_id, created_at DESC);

-- ============================================================
-- TASKS
-- ============================================================
CREATE TABLE tasks (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  company_id      UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  lead_id         UUID REFERENCES leads(id) ON DELETE SET NULL,
  assigned_to_id  UUID REFERENCES users(id) ON DELETE SET NULL,
  created_by_id   UUID NOT NULL REFERENCES users(id),
  title           TEXT NOT NULL,
  description     TEXT,
  status          TEXT NOT NULL DEFAULT 'todo' CHECK (status IN ('todo','in_progress','done','cancelled')),
  priority        TEXT NOT NULL DEFAULT 'medium' CHECK (priority IN ('urgent','high','medium','low')),
  due_date        DATE,
  completed_at    TIMESTAMPTZ,
  is_recurring    BOOLEAN NOT NULL DEFAULT false,
  recurring_rule  TEXT,
  tags            TEXT[] NOT NULL DEFAULT '{}',
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_tasks_company_id ON tasks(company_id, status);
CREATE INDEX idx_tasks_assigned ON tasks(assigned_to_id, status);
CREATE INDEX idx_tasks_lead ON tasks(lead_id);
CREATE INDEX idx_tasks_due ON tasks(company_id, due_date) WHERE status != 'done';

-- ============================================================
-- NOTES
-- ============================================================
CREATE TABLE notes (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  lead_id         UUID NOT NULL REFERENCES leads(id) ON DELETE CASCADE,
  company_id      UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  user_id         UUID NOT NULL REFERENCES users(id),
  content         TEXT NOT NULL,
  is_pinned       BOOLEAN NOT NULL DEFAULT false,
  is_ai_generated BOOLEAN NOT NULL DEFAULT false,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_notes_lead_id ON notes(lead_id, created_at DESC);

-- ============================================================
-- DOCUMENTS
-- ============================================================
CREATE TABLE documents (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  lead_id         UUID NOT NULL REFERENCES leads(id) ON DELETE CASCADE,
  company_id      UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  uploaded_by_id  UUID NOT NULL REFERENCES users(id),
  name            TEXT NOT NULL,
  type            TEXT NOT NULL DEFAULT 'other' CHECK (type IN ('quote','contract','design','photo','measurement','invoice','permit','other')),
  url             TEXT NOT NULL,
  size            BIGINT NOT NULL,
  mime_type       TEXT NOT NULL,
  description     TEXT,
  version         INTEGER DEFAULT 1,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_documents_lead_id ON documents(lead_id);

-- ============================================================
-- CALENDAR EVENTS
-- ============================================================
CREATE TABLE calendar_events (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  company_id      UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  lead_id         UUID REFERENCES leads(id) ON DELETE SET NULL,
  user_id         UUID NOT NULL REFERENCES users(id),
  title           TEXT NOT NULL,
  description     TEXT,
  type            TEXT NOT NULL DEFAULT 'other',
  start_date      TIMESTAMPTZ NOT NULL,
  end_date        TIMESTAMPTZ NOT NULL,
  all_day         BOOLEAN NOT NULL DEFAULT false,
  location        TEXT,
  attendees       TEXT[],
  color           TEXT,
  reminder_minutes INTEGER[],
  is_recurring    BOOLEAN NOT NULL DEFAULT false,
  recurring_rule  TEXT,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_events_company_id ON calendar_events(company_id, start_date);
CREATE INDEX idx_events_user_id ON calendar_events(user_id, start_date);
CREATE INDEX idx_events_lead_id ON calendar_events(lead_id);

-- ============================================================
-- AI FOLLOW-UPS
-- ============================================================
CREATE TABLE ai_follow_ups (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  lead_id       UUID NOT NULL REFERENCES leads(id) ON DELETE CASCADE,
  company_id    UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  channel       TEXT NOT NULL DEFAULT 'email' CHECK (channel IN ('email','sms','call_script')),
  subject       TEXT,
  content       TEXT NOT NULL,
  tone          TEXT NOT NULL DEFAULT 'professional',
  scheduled_for TIMESTAMPTZ,
  sent_at       TIMESTAMPTZ,
  is_approved   BOOLEAN NOT NULL DEFAULT false,
  generated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_ai_follow_ups_lead ON ai_follow_ups(lead_id);

-- ============================================================
-- HOMEOWNER PORTAL
-- ============================================================
CREATE TABLE homeowner_portals (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  lead_id         UUID UNIQUE NOT NULL REFERENCES leads(id) ON DELETE CASCADE,
  company_id      UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  token           TEXT UNIQUE NOT NULL DEFAULT encode(gen_random_bytes(32), 'hex'),
  is_enabled      BOOLEAN NOT NULL DEFAULT false,
  show_timeline   BOOLEAN NOT NULL DEFAULT true,
  show_documents  BOOLEAN NOT NULL DEFAULT true,
  show_invoice    BOOLEAN NOT NULL DEFAULT false,
  expires_at      TIMESTAMPTZ,
  last_viewed_at  TIMESTAMPTZ,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_portals_token ON homeowner_portals(token);

-- ============================================================
-- NOTIFICATIONS
-- ============================================================
CREATE TABLE notifications (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id     UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  company_id  UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  type        TEXT NOT NULL,
  title       TEXT NOT NULL,
  message     TEXT NOT NULL,
  lead_id     UUID REFERENCES leads(id) ON DELETE SET NULL,
  task_id     UUID REFERENCES tasks(id) ON DELETE SET NULL,
  is_read     BOOLEAN NOT NULL DEFAULT false,
  action_url  TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_notifications_user ON notifications(user_id, is_read, created_at DESC);

-- ============================================================
-- INVITATIONS
-- ============================================================
CREATE TABLE invitations (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  company_id  UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  email       TEXT NOT NULL,
  role        TEXT NOT NULL DEFAULT 'sales',
  token       TEXT UNIQUE NOT NULL DEFAULT encode(gen_random_bytes(32), 'hex'),
  invited_by  UUID NOT NULL REFERENCES users(id),
  accepted_at TIMESTAMPTZ,
  expires_at  TIMESTAMPTZ NOT NULL DEFAULT (NOW() + INTERVAL '7 days'),
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- AUDIT LOG
-- ============================================================
CREATE TABLE audit_logs (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  company_id  UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  user_id     UUID REFERENCES users(id) ON DELETE SET NULL,
  action      TEXT NOT NULL,
  table_name  TEXT NOT NULL,
  record_id   UUID,
  old_values  JSONB,
  new_values  JSONB,
  ip_address  INET,
  user_agent  TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_audit_company ON audit_logs(company_id, created_at DESC);

-- ============================================================
-- TRIGGERS — auto-update updated_at
-- ============================================================
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER tr_companies_updated BEFORE UPDATE ON companies FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER tr_users_updated BEFORE UPDATE ON users FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER tr_customers_updated BEFORE UPDATE ON customers FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER tr_leads_updated BEFORE UPDATE ON leads FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER tr_tasks_updated BEFORE UPDATE ON tasks FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER tr_notes_updated BEFORE UPDATE ON notes FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER tr_events_updated BEFORE UPDATE ON calendar_events FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ============================================================
-- FUNCTION — Update lead last_activity_at when activity added
-- ============================================================
CREATE OR REPLACE FUNCTION sync_lead_activity()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE leads
  SET last_activity_at = NEW.created_at,
      updated_at = NOW()
  WHERE id = NEW.lead_id;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER tr_sync_lead_activity
AFTER INSERT ON activities
FOR EACH ROW EXECUTE FUNCTION sync_lead_activity();

-- ============================================================
-- FUNCTION — Record stage change in activities
-- ============================================================
CREATE OR REPLACE FUNCTION log_stage_change()
RETURNS TRIGGER AS $$
BEGIN
  IF OLD.stage IS DISTINCT FROM NEW.stage THEN
    INSERT INTO activities (lead_id, company_id, type, title, description, metadata)
    VALUES (
      NEW.id,
      NEW.company_id,
      'stage_change',
      'Stage changed to ' || NEW.stage,
      'Lead moved from ' || OLD.stage || ' to ' || NEW.stage,
      jsonb_build_object('from_stage', OLD.stage, 'to_stage', NEW.stage)
    );
    NEW.stage_updated_at = NOW();
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER tr_log_stage_change
BEFORE UPDATE ON leads
FOR EACH ROW EXECUTE FUNCTION log_stage_change();

-- ============================================================
-- VIEWS
-- ============================================================

-- Pipeline summary view
CREATE OR REPLACE VIEW pipeline_summary AS
SELECT
  l.company_id,
  l.stage,
  COUNT(*) AS lead_count,
  SUM(l.estimated_value) AS total_value,
  AVG(l.ai_score) AS avg_ai_score,
  AVG(l.probability) AS avg_probability
FROM leads l
WHERE l.stage NOT IN ('lost', 'on_hold')
GROUP BY l.company_id, l.stage;

-- Team performance view
CREATE OR REPLACE VIEW team_performance AS
SELECT
  u.id AS user_id,
  u.name,
  u.company_id,
  COUNT(l.id) FILTER (WHERE l.stage = 'project_complete') AS deals_won,
  COUNT(l.id) FILTER (WHERE l.stage = 'lost') AS deals_lost,
  SUM(l.quote_amount) FILTER (WHERE l.stage = 'project_complete') AS total_revenue,
  AVG(l.quote_amount) FILTER (WHERE l.stage = 'project_complete') AS avg_deal_size,
  COUNT(l.id) FILTER (WHERE l.stage NOT IN ('project_complete', 'lost')) AS active_leads
FROM users u
LEFT JOIN leads l ON l.assigned_to_id = u.id
GROUP BY u.id, u.name, u.company_id;

-- Customer lifetime value view
CREATE OR REPLACE VIEW customer_ltv AS
SELECT
  c.id,
  c.company_id,
  c.first_name,
  c.last_name,
  COUNT(l.id) AS total_projects,
  COALESCE(SUM(l.quote_amount) FILTER (WHERE l.stage = 'project_complete'), 0) AS lifetime_value,
  MAX(l.completed_at) AS last_project_at
FROM customers c
LEFT JOIN leads l ON l.customer_id = c.id
GROUP BY c.id, c.company_id, c.first_name, c.last_name;
