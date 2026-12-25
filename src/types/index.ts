export type ContactStatus = 'active' | 'inactive'
export type LeadStatus = 'new' | 'contacted' | 'qualified' | 'lost'
export type DealStage = 'prospect' | 'qualified' | 'proposal' | 'negotiation' | 'won' | 'lost'
export type ActivityType = 'call' | 'email' | 'meeting' | 'task'
export type ActivityStatus = 'upcoming' | 'completed'

export interface Contact {
  id: string
  name: string
  email: string
  phone?: string
  company?: string
  role?: string
  city?: string
  status: ContactStatus
  value: number
  tags: string[]
  last_contact?: string
  created_at: string
}

export interface Lead {
  id: string
  name: string
  company?: string
  email: string
  phone?: string
  source: string
  status: LeadStatus
  value: number
  assignee?: string
  created_at: string
}

export interface Deal {
  id: string
  title: string
  company: string
  value: number
  stage: DealStage
  close_date?: string
  contact?: string
  probability: number
  assignee?: string
  created_at: string
}

export interface Activity {
  id: string
  type: ActivityType
  title: string
  contact?: string
  company?: string
  date: string
  time?: string
  status: ActivityStatus
  notes?: string
  created_at: string
}

export type AccountType = 'customer' | 'partner' | 'prospect' | 'vendor'

export interface Account {
  id: string
  name: string
  industry?: string
  website?: string
  phone?: string
  email?: string
  city?: string
  country?: string
  employees?: number
  revenue?: number
  type: AccountType
  owner?: string
  description?: string
  created_at: string
}

export interface KPI {
  total_revenue: number
  pipeline_value: number
  new_leads: number
  win_rate: number
}
