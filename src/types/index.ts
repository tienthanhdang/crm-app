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

export type LeadRating = 'hot' | 'warm' | 'cold'

export interface Lead {
  id: string
  name: string
  company?: string
  email: string
  phone?: string
  mobile?: string
  source: string
  status: LeadStatus
  rating?: LeadRating
  value: number
  assignee?: string
  title?: string
  website?: string
  industry?: string
  city?: string
  country?: string
  annual_revenue?: number
  no_employees?: number
  description?: string
  converted?: boolean
  external_id?: string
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

export type AccountType   = 'customer' | 'partner' | 'prospect' | 'vendor'
export type TaskPriority  = 'low' | 'medium' | 'high' | 'urgent'
export type TaskStatus    = 'todo' | 'in_progress' | 'done'
export type CallDirection = 'inbound' | 'outbound'
export type CallOutcome   = 'connected' | 'no_answer' | 'voicemail' | 'busy'
export type MeetingStatus = 'scheduled' | 'completed' | 'cancelled'

export interface Task {
  id: string; title: string; description?: string
  priority: TaskPriority; status: TaskStatus
  due_date?: string; assignee?: string; related_to?: string
  created_at: string
}

export interface Call {
  id: string; contact: string; company?: string
  direction: CallDirection; outcome: CallOutcome
  duration?: number; notes?: string
  date: string; time?: string; assignee?: string
  created_at: string
}

export interface Meeting {
  id: string; title: string
  attendees: string[]; location?: string; agenda?: string
  date: string; time?: string; duration?: number
  status: MeetingStatus; related_to?: string
  created_at: string
}

export interface FeedPost {
  id: string; author: string; content: string
  type: 'post' | 'system'; related_to?: string
  created_at: string
}

export interface Document {
  id: string; name: string; file_type: string
  size?: string; url?: string; related_to?: string
  tags: string[]; owner?: string; created_at: string
}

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
