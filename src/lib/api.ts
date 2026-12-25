import { supabase } from './supabase'
import type { Contact, Lead, Deal, Activity, Account, Task, Call, Meeting, FeedPost, Document } from '../types'

const configured = !!(
  import.meta.env.VITE_SUPABASE_URL &&
  !import.meta.env.VITE_SUPABASE_URL.includes('your-project')
)

async function query<T>(table: string, orderBy = 'created_at'): Promise<T[] | null> {
  if (!configured) return null
  const { data, error } = await supabase.from(table).select('*').order(orderBy, { ascending: false })
  if (error) { console.error(`[api] ${table}:`, error.message); return null }
  return data as T[]
}

async function insert<T>(table: string, row: T): Promise<T | null> {
  if (!configured) return null
  const { data, error } = await supabase.from(table).insert(row).select().single()
  if (error) { console.error(`[api] insert ${table}:`, error.message); return null }
  return data as T
}

async function patch(table: string, id: string, data: object): Promise<boolean> {
  if (!configured) return false
  const { error } = await supabase.from(table).update(data).eq('id', id)
  if (error) { console.error(`[api] update ${table}:`, error.message); return false }
  return true
}

async function remove(table: string, id: string): Promise<boolean> {
  if (!configured) return false
  const { error } = await supabase.from(table).delete().eq('id', id)
  if (error) { console.error(`[api] delete ${table}:`, error.message); return false }
  return true
}

export const api = {
  isConfigured: () => configured,

  contacts: {
    list:   ()                                  => query<Contact>('contacts'),
    create: (c: Contact)                        => insert<Contact>('contacts', c),
    update: (id: string, d: Partial<Contact>)   => patch('contacts', id, d),
    delete: (id: string)                        => remove('contacts', id),
  },
  leads: {
    list:   ()                                  => query<Lead>('leads'),
    create: (l: Lead)                           => insert<Lead>('leads', l),
    update: (id: string, d: Partial<Lead>)      => patch('leads', id, d),
    delete: (id: string)                        => remove('leads', id),
  },
  deals: {
    list:   ()                                  => query<Deal>('deals'),
    create: (d: Deal)                           => insert<Deal>('deals', d),
    update: (id: string, d: Partial<Deal>)      => patch('deals', id, d),
    delete: (id: string)                        => remove('deals', id),
  },
  activities: {
    list:   ()                                  => query<Activity>('activities'),
    create: (a: Activity)                       => insert<Activity>('activities', a),
    update: (id: string, d: Partial<Activity>)  => patch('activities', id, d),
  },
  accounts: {
    list:   ()                                  => query<Account>('accounts'),
    create: (a: Account)                        => insert<Account>('accounts', a),
    update: (id: string, d: Partial<Account>)   => patch('accounts', id, d),
    delete: (id: string)                        => remove('accounts', id),
  },
  tasks: {
    list:   ()                                  => query<Task>('tasks'),
    create: (t: Task)                           => insert<Task>('tasks', t),
    update: (id: string, d: Partial<Task>)      => patch('tasks', id, d),
    delete: (id: string)                        => remove('tasks', id),
  },
  calls: {
    list:   ()                                  => query<Call>('calls'),
    create: (c: Call)                           => insert<Call>('calls', c),
    update: (id: string, d: Partial<Call>)      => patch('calls', id, d),
    delete: (id: string)                        => remove('calls', id),
  },
  meetings: {
    list:   ()                                  => query<Meeting>('meetings'),
    create: (m: Meeting)                        => insert<Meeting>('meetings', m),
    update: (id: string, d: Partial<Meeting>)   => patch('meetings', id, d),
    delete: (id: string)                        => remove('meetings', id),
  },
  feedPosts: {
    list:   ()                                  => query<FeedPost>('feed_posts'),
    create: (p: FeedPost)                       => insert<FeedPost>('feed_posts', p),
    delete: (id: string)                        => remove('feed_posts', id),
  },
  documents: {
    list:   ()                                  => query<Document>('documents'),
    create: (d: Document)                       => insert<Document>('documents', d),
    update: (id: string, d: Partial<Document>)  => patch('documents', id, d),
    delete: (id: string)                        => remove('documents', id),
  },
}
