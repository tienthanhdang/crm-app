-- ============================================================
-- CRM Pro — PostgreSQL Schema (Supabase)
-- Run this in Supabase SQL Editor: https://supabase.com/dashboard
-- ============================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================
-- CONTACTS
-- ============================================================
CREATE TABLE IF NOT EXISTS contacts (
  id           UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
  name         TEXT        NOT NULL,
  email        TEXT        NOT NULL,
  phone        TEXT,
  company      TEXT,
  role         TEXT,
  city         TEXT,
  status       TEXT        NOT NULL DEFAULT 'active' CHECK (status IN ('active','inactive')),
  value        BIGINT      NOT NULL DEFAULT 0,
  tags         TEXT[]      DEFAULT '{}',
  last_contact DATE,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- LEADS
-- ============================================================
CREATE TABLE IF NOT EXISTS leads (
  id             UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
  name           TEXT        NOT NULL,
  company        TEXT,
  email          TEXT        NOT NULL,
  phone          TEXT,
  mobile         TEXT,
  source         TEXT        NOT NULL DEFAULT 'Website',
  status         TEXT        NOT NULL DEFAULT 'new' CHECK (status IN ('new','contacted','qualified','lost')),
  rating         TEXT        CHECK (rating IN ('hot','warm','cold')),
  value          BIGINT      NOT NULL DEFAULT 0,
  assignee       TEXT,
  title          TEXT,
  website        TEXT,
  industry       TEXT,
  city           TEXT,
  country        TEXT,
  annual_revenue BIGINT,
  no_employees   INTEGER,
  description    TEXT,
  converted      BOOLEAN     DEFAULT FALSE,
  external_id    TEXT,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- ACCOUNTS
-- ============================================================
CREATE TABLE IF NOT EXISTS accounts (
  id          UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
  name        TEXT        NOT NULL,
  industry    TEXT,
  website     TEXT,
  phone       TEXT,
  email       TEXT,
  city        TEXT,
  country     TEXT,
  employees   INTEGER,
  revenue     BIGINT,
  type        TEXT        NOT NULL DEFAULT 'customer' CHECK (type IN ('customer','partner','prospect','vendor')),
  owner       TEXT,
  description TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- DEALS
-- ============================================================
CREATE TABLE IF NOT EXISTS deals (
  id          UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
  title       TEXT        NOT NULL,
  company     TEXT        NOT NULL,
  value       BIGINT      NOT NULL DEFAULT 0,
  stage       TEXT        NOT NULL DEFAULT 'prospect' CHECK (stage IN ('prospect','qualified','proposal','negotiation','won','lost')),
  close_date  DATE,
  contact     TEXT,
  probability INTEGER     NOT NULL DEFAULT 20 CHECK (probability BETWEEN 0 AND 100),
  assignee    TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- ACTIVITIES
-- ============================================================
CREATE TABLE IF NOT EXISTS activities (
  id          UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
  type        TEXT        NOT NULL CHECK (type IN ('call','email','meeting','task')),
  title       TEXT        NOT NULL,
  contact     TEXT,
  company     TEXT,
  date        DATE        NOT NULL,
  time        TEXT,
  status      TEXT        NOT NULL DEFAULT 'upcoming' CHECK (status IN ('upcoming','completed')),
  notes       TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- TASKS
-- ============================================================
CREATE TABLE IF NOT EXISTS tasks (
  id          UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
  title       TEXT        NOT NULL,
  description TEXT,
  priority    TEXT        NOT NULL DEFAULT 'medium' CHECK (priority IN ('low','medium','high','urgent')),
  status      TEXT        NOT NULL DEFAULT 'todo' CHECK (status IN ('todo','in_progress','done')),
  due_date    DATE,
  assignee    TEXT,
  related_to  TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- CALLS
-- ============================================================
CREATE TABLE IF NOT EXISTS calls (
  id          UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
  contact     TEXT        NOT NULL,
  company     TEXT,
  direction   TEXT        NOT NULL DEFAULT 'outbound' CHECK (direction IN ('inbound','outbound')),
  outcome     TEXT        NOT NULL DEFAULT 'connected' CHECK (outcome IN ('connected','no_answer','voicemail','busy')),
  duration    INTEGER,
  notes       TEXT,
  date        DATE        NOT NULL,
  time        TEXT,
  assignee    TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- MEETINGS
-- ============================================================
CREATE TABLE IF NOT EXISTS meetings (
  id          UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
  title       TEXT        NOT NULL,
  attendees   TEXT[]      DEFAULT '{}',
  location    TEXT,
  agenda      TEXT,
  date        DATE        NOT NULL,
  time        TEXT,
  duration    INTEGER,
  status      TEXT        NOT NULL DEFAULT 'scheduled' CHECK (status IN ('scheduled','completed','cancelled')),
  related_to  TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- FEED POSTS
-- ============================================================
CREATE TABLE IF NOT EXISTS feed_posts (
  id          UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
  author      TEXT        NOT NULL,
  content     TEXT        NOT NULL,
  type        TEXT        NOT NULL DEFAULT 'post' CHECK (type IN ('post','system')),
  related_to  TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- DOCUMENTS
-- ============================================================
CREATE TABLE IF NOT EXISTS documents (
  id          UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
  name        TEXT        NOT NULL,
  file_type   TEXT        NOT NULL DEFAULT 'PDF',
  size        TEXT,
  url         TEXT,
  related_to  TEXT,
  tags        TEXT[]      DEFAULT '{}',
  owner       TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- INDEXES (for search performance)
-- ============================================================
CREATE INDEX IF NOT EXISTS idx_leads_status    ON leads(status);
CREATE INDEX IF NOT EXISTS idx_leads_email     ON leads(email);
CREATE INDEX IF NOT EXISTS idx_contacts_email  ON contacts(email);
CREATE INDEX IF NOT EXISTS idx_deals_stage     ON deals(stage);
CREATE INDEX IF NOT EXISTS idx_tasks_status    ON tasks(status);
CREATE INDEX IF NOT EXISTS idx_calls_date      ON calls(date);
CREATE INDEX IF NOT EXISTS idx_meetings_date   ON meetings(date);

-- ============================================================
-- ROW LEVEL SECURITY
-- (Uncomment after setting up Supabase Auth)
-- ============================================================
-- ALTER TABLE contacts   ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE leads      ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE deals      ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE activities ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE accounts   ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE tasks      ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE calls      ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE meetings   ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE feed_posts ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE documents  ENABLE ROW LEVEL SECURITY;

-- ============================================================
-- SAMPLE DATA
-- ============================================================
INSERT INTO contacts (name, email, phone, company, role, city, status, value, tags) VALUES
  ('Nguyễn Văn An',   'an.nguyen@techviet.vn',   '0901 234 567', 'TechViet Corp',   'CEO',      'Hà Nội',   'active', 150000000, ARRAY['VIP','Enterprise']),
  ('Trần Thị Bình',   'binh.tran@startup.vn',    '0912 345 678', 'StartupVN',       'CTO',      'TP.HCM',   'active',  75000000, ARRAY['Tech']),
  ('Phạm Quốc Dũng',  'dung.pham@finance.vn',    '0934 567 890', 'FinanceGroup',    'Director', 'Hà Nội',   'active', 220000000, ARRAY['VIP','Finance']),
  ('Vũ Thanh Phong',  'phong.vu@logistics.vn',   '0956 789 012', 'LogiViet',        'COO',      'Hải Phòng','active',  95000000, ARRAY['Logistics']),
  ('Bùi Văn Hải',     'hai.bui@construction.vn', '0978 901 234', 'BuildViet Corp',  'Director', 'Hà Nội',   'active', 180000000, ARRAY['Construction']);

INSERT INTO leads (name, company, email, phone, source, status, rating, value, assignee, industry, city) VALUES
  ('Hồ Văn Nam',    'AgriTech VN',    'nam.ho@agri.vn',    '0901111222', 'LinkedIn',  'qualified', 'hot',  120000000, 'Minh Tuấn', 'Agriculture', 'TP.HCM'),
  ('Châu Thị Oanh', 'BioScience Lab', 'oanh.chau@bio.vn',  '0902222333', 'Cold Call', 'new',       'warm', 200000000, 'Thu Hà',    'Healthcare',  'Hà Nội'),
  ('Vũ Đình Rạng',  'CleanEnergy VN', 'rang.vu@clean.vn',  '0903333444', 'Event',     'contacted', 'hot',  500000000, 'Minh Tuấn', 'Energy',      'Đà Nẵng'),
  ('Cao Thị Uyên',  'FinPay Corp',    'uyen.cao@finpay.vn','0904444555', 'Website',   'qualified', 'warm', 320000000, 'Minh Tuấn', 'Finance',     'TP.HCM');

INSERT INTO accounts (name, industry, website, phone, city, country, employees, revenue, type, owner) VALUES
  ('TechViet Corp',   'Technology',    'https://techviet.vn',   '024 1234 5678', 'Hà Nội',   'Vietnam', 250, 50000000000, 'customer', 'Minh Tuấn'),
  ('FinanceGroup',    'Finance',       'https://fingroup.vn',   '028 9876 5432', 'TP.HCM',   'Vietnam', 500, 120000000000,'customer', 'Thu Hà'),
  ('StartupVN',       'Technology',    'https://startupvn.io',  '028 1111 2222', 'TP.HCM',   'Vietnam',  30,  5000000000, 'prospect', 'Minh Tuấn'),
  ('LogiViet',        'Logistics',     'https://logiviet.vn',   '031 3333 4444', 'Hải Phòng','Vietnam', 180, 30000000000, 'partner',  'Thu Hà');

INSERT INTO deals (title, company, value, stage, close_date, contact, probability, assignee) VALUES
  ('CRM Enterprise Package',      'TechViet Corp',  150000000, 'proposal',    '2027-01-15', 'Nguyễn Văn An',  60, 'Minh Tuấn'),
  ('Digital Transform Bundle',    'FinanceGroup',   220000000, 'negotiation', '2027-01-30', 'Phạm Quốc Dũng', 80, 'Thu Hà'),
  ('Logistics Management System', 'LogiViet',       350000000, 'won',         '2026-12-15', 'Vũ Thanh Phong', 100,'Minh Tuấn'),
  ('ERP Integration Project',     'BuildViet Corp', 280000000, 'proposal',    '2027-01-20', 'Bùi Văn Hải',    55, 'Hùng Anh'),
  ('Smart Energy Dashboard',      'CleanEnergy VN', 500000000, 'prospect',    '2027-04-01', 'Vũ Đình Rạng',   15, 'Thu Hà');

INSERT INTO activities (type, title, contact, company, date, time, status, notes) VALUES
  ('call',    'Gọi tư vấn sản phẩm',  'Nguyễn Văn An',  'TechViet Corp', '2026-12-25', '10:00', 'completed', 'KH quan tâm gói Enterprise'),
  ('email',   'Gửi báo giá Q1/2027',  'Phạm Quốc Dũng', 'FinanceGroup',  '2026-12-25', '14:30', 'completed', 'Báo giá đã xác nhận'),
  ('meeting', 'Demo sản phẩm Online', 'Trần Thị Bình',  'StartupVN',     '2026-12-26', '09:00', 'upcoming',  'Demo CRM + API integration'),
  ('task',    'Chuẩn bị proposal Q1', 'Bùi Văn Hải',    'BuildViet Corp','2026-12-26', '16:00', 'upcoming',  'Proposal 15 trang ERP');

INSERT INTO tasks (title, priority, status, due_date, assignee) VALUES
  ('Gửi báo giá cho TechViet',   'high',   'in_progress', '2026-12-26', 'Minh Tuấn'),
  ('Follow up Châu Thị Oanh',    'medium', 'todo',        '2026-12-27', 'Thu Hà'),
  ('Cập nhật CRM data Q4',       'low',    'done',        '2026-12-24', 'Minh Tuấn'),
  ('Chuẩn bị slide demo ERP',    'urgent', 'todo',        '2026-12-28', 'Hùng Anh');

INSERT INTO calls (contact, company, direction, outcome, duration, notes, date, time, assignee) VALUES
  ('Nguyễn Văn An',  'TechViet Corp', 'outbound', 'connected',  18, 'Trao đổi về yêu cầu tích hợp API',  '2026-12-24', '10:00', 'Minh Tuấn'),
  ('Châu Thị Oanh',  'BioScience Lab','outbound', 'no_answer',   0, 'Sẽ gọi lại buổi chiều',             '2026-12-24', '14:00', 'Thu Hà'),
  ('Vũ Thanh Phong', 'LogiViet',      'inbound',  'connected',  25, 'KH hỏi về gói enterprise',           '2026-12-25', '09:30', 'Minh Tuấn');

INSERT INTO meetings (title, attendees, location, date, time, duration, status, related_to) VALUES
  ('Kickoff CRM Project',  ARRAY['Minh Tuấn','Nguyễn Văn An','Trần Thị Bình'], 'Phòng họp A - Hà Nội', '2026-12-26', '09:00', 90, 'scheduled',  'TechViet Corp'),
  ('Demo ERP cho BuildViet',ARRAY['Hùng Anh','Bùi Văn Hải'],                   'Online (Google Meet)',  '2026-12-28', '14:00', 60, 'scheduled',  'BuildViet Corp'),
  ('Review Q4 Pipeline',   ARRAY['Minh Tuấn','Thu Hà','Hùng Anh'],             'Văn phòng TP.HCM',     '2026-12-30', '10:00', 120,'scheduled', 'Internal');
