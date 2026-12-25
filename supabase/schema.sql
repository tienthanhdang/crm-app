-- ============================================================
-- CRM Pro — PostgreSQL Schema (Supabase)
-- Run this in Supabase SQL Editor: https://supabase.com/dashboard
-- ============================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================
-- CONTACTS
-- ============================================================
CREATE TABLE IF NOT EXISTS contacts (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name        TEXT NOT NULL,
  email       TEXT NOT NULL,
  phone       TEXT,
  company     TEXT,
  role        TEXT,
  city        TEXT,
  status      TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active','inactive')),
  value       BIGINT NOT NULL DEFAULT 0,
  tags        TEXT[] DEFAULT '{}',
  last_contact DATE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- LEADS
-- ============================================================
CREATE TABLE IF NOT EXISTS leads (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name        TEXT NOT NULL,
  company     TEXT,
  email       TEXT NOT NULL,
  phone       TEXT,
  source      TEXT NOT NULL DEFAULT 'Website',
  status      TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new','contacted','qualified','lost')),
  value       BIGINT NOT NULL DEFAULT 0,
  assignee    TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- DEALS
-- ============================================================
CREATE TABLE IF NOT EXISTS deals (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title       TEXT NOT NULL,
  company     TEXT NOT NULL,
  value       BIGINT NOT NULL DEFAULT 0,
  stage       TEXT NOT NULL DEFAULT 'prospect' CHECK (stage IN ('prospect','qualified','proposal','negotiation','won','lost')),
  close_date  DATE,
  contact     TEXT,
  probability INTEGER NOT NULL DEFAULT 20 CHECK (probability BETWEEN 0 AND 100),
  assignee    TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- ACTIVITIES
-- ============================================================
CREATE TABLE IF NOT EXISTS activities (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  type        TEXT NOT NULL CHECK (type IN ('call','email','meeting','task')),
  title       TEXT NOT NULL,
  contact     TEXT,
  company     TEXT,
  date        DATE NOT NULL,
  time        TEXT,
  status      TEXT NOT NULL DEFAULT 'upcoming' CHECK (status IN ('upcoming','completed')),
  notes       TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- ROW LEVEL SECURITY (optional — enable if using auth)
-- ============================================================
-- ALTER TABLE contacts  ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE leads     ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE deals     ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE activities ENABLE ROW LEVEL SECURITY;

-- ============================================================
-- SAMPLE DATA (optional seed)
-- ============================================================
INSERT INTO contacts (name, email, phone, company, role, city, status, value, tags) VALUES
  ('Nguyễn Văn An',   'an.nguyen@techviet.vn',      '0901 234 567', 'TechViet Corp',   'CEO',           'Hà Nội',  'active',   150000000, ARRAY['VIP','Enterprise']),
  ('Trần Thị Bình',   'binh.tran@startup.vn',       '0912 345 678', 'StartupVN',       'CTO',           'TP.HCM',  'active',    75000000, ARRAY['Tech']),
  ('Phạm Quốc Dũng',  'dung.pham@finance.vn',       '0934 567 890', 'FinanceGroup',    'Director',      'Hà Nội',  'active',   220000000, ARRAY['VIP','Finance']),
  ('Vũ Thanh Phong',  'phong.vu@logistics.vn',      '0956 789 012', 'LogiViet',        'COO',           'Hải Phòng','active',   95000000, ARRAY['Logistics']),
  ('Bùi Văn Hải',     'hai.bui@construction.vn',    '0978 901 234', 'BuildViet Corp',  'Director',      'Hà Nội',  'active',   180000000, ARRAY['Construction']);

INSERT INTO leads (name, company, email, source, status, value, assignee) VALUES
  ('Hồ Văn Nam',     'AgriTech VN',   'nam.ho@agri.vn',    'LinkedIn',   'qualified',  120000000, 'Minh Tuấn'),
  ('Châu Thị Oanh',  'BioScience Lab','oanh.chau@bio.vn',  'Cold Call',  'new',        200000000, 'Thu Hà'),
  ('Vũ Đình Rạng',   'CleanEnergy VN','rang.vu@clean.vn',  'Event',      'contacted',  500000000, 'Minh Tuấn'),
  ('Cao Thị Uyên',   'FinPay Corp',   'uyen.cao@finpay.vn','Website',    'qualified',  320000000, 'Minh Tuấn');

INSERT INTO deals (title, company, value, stage, close_date, contact, probability, assignee) VALUES
  ('CRM Enterprise Package',   'TechViet Corp',  150000000, 'proposal',    '2027-01-15', 'Nguyễn Văn An',  60, 'Minh Tuấn'),
  ('Digital Transform Bundle', 'FinanceGroup',   220000000, 'negotiation', '2027-01-30', 'Phạm Quốc Dũng', 80, 'Thu Hà'),
  ('Logistics Management System','LogiViet',     350000000, 'won',         '2026-12-15', 'Vũ Thanh Phong', 100,'Minh Tuấn'),
  ('ERP Integration Project',  'BuildViet Corp', 280000000, 'proposal',    '2027-01-20', 'Bùi Văn Hải',    55, 'Hùng Anh'),
  ('Smart Energy Dashboard',   'CleanEnergy VN', 500000000, 'prospect',    '2027-04-01', 'Vũ Đình Rạng',   15, 'Thu Hà');

INSERT INTO activities (type, title, contact, company, date, time, status, notes) VALUES
  ('call',    'Gọi tư vấn sản phẩm',  'Nguyễn Văn An',  'TechViet Corp', '2026-12-25', '10:00', 'completed', 'KH quan tâm gói Enterprise'),
  ('email',   'Gửi báo giá Q1/2027',  'Phạm Quốc Dũng', 'FinanceGroup',  '2026-12-25', '14:30', 'completed', 'Báo giá đã xác nhận'),
  ('meeting', 'Demo sản phẩm Online', 'Trần Thị Bình',  'StartupVN',     '2026-12-26', '09:00', 'upcoming',  'Demo CRM + API integration'),
  ('task',    'Chuẩn bị proposal Q1', 'Bùi Văn Hải',    'BuildViet Corp','2026-12-26', '16:00', 'upcoming',  'Proposal 15 trang ERP');
