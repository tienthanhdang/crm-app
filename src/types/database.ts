export type Json = string | number | boolean | null | { [key: string]: Json } | Json[]

export interface Database {
  public: {
    Tables: {
      contacts: {
        Row: {
          id: string
          name: string
          email: string
          phone: string | null
          company: string | null
          role: string | null
          city: string | null
          status: 'active' | 'inactive'
          value: number
          tags: string[]
          last_contact: string | null
          created_at: string
        }
        Insert: Omit<Database['public']['Tables']['contacts']['Row'], 'id' | 'created_at'>
        Update: Partial<Database['public']['Tables']['contacts']['Insert']>
      }
      leads: {
        Row: {
          id: string
          name: string
          company: string | null
          email: string
          phone: string | null
          source: string
          status: 'new' | 'contacted' | 'qualified' | 'lost'
          value: number
          assignee: string | null
          created_at: string
        }
        Insert: Omit<Database['public']['Tables']['leads']['Row'], 'id' | 'created_at'>
        Update: Partial<Database['public']['Tables']['leads']['Insert']>
      }
      deals: {
        Row: {
          id: string
          title: string
          company: string
          value: number
          stage: 'prospect' | 'qualified' | 'proposal' | 'negotiation' | 'won' | 'lost'
          close_date: string | null
          contact: string | null
          probability: number
          assignee: string | null
          created_at: string
        }
        Insert: Omit<Database['public']['Tables']['deals']['Row'], 'id' | 'created_at'>
        Update: Partial<Database['public']['Tables']['deals']['Insert']>
      }
      activities: {
        Row: {
          id: string
          type: 'call' | 'email' | 'meeting' | 'task'
          title: string
          contact: string | null
          company: string | null
          date: string
          time: string | null
          status: 'upcoming' | 'completed'
          notes: string | null
          created_at: string
        }
        Insert: Omit<Database['public']['Tables']['activities']['Row'], 'id' | 'created_at'>
        Update: Partial<Database['public']['Tables']['activities']['Insert']>
      }
    }
  }
}
