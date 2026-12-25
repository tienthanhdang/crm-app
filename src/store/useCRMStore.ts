import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Contact, Lead, Deal, Activity, Account, Task, Call, Meeting, FeedPost, Document } from '../types'
import { mockContacts, mockLeads, mockDeals, mockActivities } from '../data/mock'
import { api } from '../lib/api'

interface Toast { id: number; msg: string; type: 'success' | 'error' | 'info' }

interface CRMState {
  contacts:   Contact[]
  leads:      Lead[]
  deals:      Deal[]
  activities: Activity[]
  accounts:   Account[]
  tasks:      Task[]
  calls:      Call[]
  meetings:   Meeting[]
  feedPosts:  FeedPost[]
  documents:  Document[]
  toasts:     Toast[]
  loading:    boolean

  setContacts:    (c: Contact[])  => void
  addContact:     (c: Contact)    => void
  updateContact:  (id: string, d: Partial<Contact>)  => void
  deleteContact:  (id: string)    => void

  setLeads:    (l: Lead[])   => void
  addLead:     (l: Lead)     => void
  updateLead:  (id: string, d: Partial<Lead>)   => void
  deleteLead:  (id: string)  => void

  setDeals:    (d: Deal[])   => void
  addDeal:     (d: Deal)     => void
  updateDeal:  (id: string, d: Partial<Deal>)   => void
  deleteDeal:  (id: string)  => void

  setActivities:   (a: Activity[])  => void
  addActivity:     (a: Activity)    => void
  updateActivity:  (id: string, d: Partial<Activity>) => void

  addAccount:    (a: Account)    => void
  updateAccount: (id: string, d: Partial<Account>)   => void
  deleteAccount: (id: string)   => void

  addTask:    (t: Task)    => void
  updateTask: (id: string, d: Partial<Task>)   => void
  deleteTask: (id: string) => void

  addCall:    (c: Call)    => void
  updateCall: (id: string, d: Partial<Call>)   => void
  deleteCall: (id: string) => void

  addMeeting:    (m: Meeting)    => void
  updateMeeting: (id: string, d: Partial<Meeting>)   => void
  deleteMeeting: (id: string)   => void

  addFeedPost:    (p: FeedPost) => void
  deleteFeedPost: (id: string)  => void

  addDocument:    (d: Document)  => void
  updateDocument: (id: string, data: Partial<Document>) => void
  deleteDocument: (id: string)   => void

  notify:       (msg: string, type?: 'success' | 'error' | 'info') => void
  dismissToast: (id: number) => void
  setLoading:   (v: boolean) => void
}

export const useCRMStore = create<CRMState>()(persist((set, get) => {
  // Load all tables from Supabase when credentials are configured
  if (api.isConfigured()) {
    Promise.all([
      api.contacts.list(), api.leads.list(), api.deals.list(), api.activities.list(),
      api.accounts.list(), api.tasks.list(), api.calls.list(), api.meetings.list(),
      api.feedPosts.list(), api.documents.list(),
    ]).then(([contacts, leads, deals, activities, accounts, tasks, calls, meetings, feedPosts, documents]) => {
      set({
        contacts:   contacts   ?? mockContacts,
        leads:      leads      ?? mockLeads,
        deals:      deals      ?? mockDeals,
        activities: activities ?? mockActivities,
        accounts:   accounts   ?? [],
        tasks:      tasks      ?? [],
        calls:      calls      ?? [],
        meetings:   meetings   ?? [],
        feedPosts:  feedPosts  ?? [],
        documents:  documents  ?? [],
      })
    })
  }

  return {
    contacts:   mockContacts,
    leads:      mockLeads,
    deals:      mockDeals,
    activities: mockActivities,
    accounts:   [],
    tasks:      [],
    calls:      [],
    meetings:   [],
    feedPosts:  [],
    documents:  [],
    toasts:     [],
    loading:    false,

    setContacts:    (contacts)   => set({ contacts }),
    addContact:     (c)          => { set((s) => ({ contacts: [c, ...s.contacts] })); api.contacts.create(c) },
    updateContact:  (id, d)      => { set((s) => ({ contacts: s.contacts.map((c) => c.id === id ? { ...c, ...d } : c) })); api.contacts.update(id, d) },
    deleteContact:  (id)         => { set((s) => ({ contacts: s.contacts.filter((c) => c.id !== id) })); api.contacts.delete(id) },

    setLeads:       (leads)      => set({ leads }),
    addLead:        (l)          => { set((s) => ({ leads: [l, ...s.leads] })); api.leads.create(l) },
    updateLead:     (id, d)      => { set((s) => ({ leads: s.leads.map((l) => l.id === id ? { ...l, ...d } : l) })); api.leads.update(id, d) },
    deleteLead:     (id)         => { set((s) => ({ leads: s.leads.filter((l) => l.id !== id) })); api.leads.delete(id) },

    setDeals:       (deals)      => set({ deals }),
    addDeal:        (d)          => { set((s) => ({ deals: [d, ...s.deals] })); api.deals.create(d) },
    updateDeal:     (id, d)      => { set((s) => ({ deals: s.deals.map((x) => x.id === id ? { ...x, ...d } : x) })); api.deals.update(id, d) },
    deleteDeal:     (id)         => { set((s) => ({ deals: s.deals.filter((d) => d.id !== id) })); api.deals.delete(id) },

    setActivities:  (activities) => set({ activities }),
    addActivity:    (a)          => { set((s) => ({ activities: [a, ...s.activities] })); api.activities.create(a) },
    updateActivity: (id, d)      => { set((s) => ({ activities: s.activities.map((a) => a.id === id ? { ...a, ...d } : a) })); api.activities.update(id, d) },

    addAccount:     (a)          => { set((s) => ({ accounts: [a, ...s.accounts] })); api.accounts.create(a) },
    updateAccount:  (id, d)      => { set((s) => ({ accounts: s.accounts.map((a) => a.id === id ? { ...a, ...d } : a) })); api.accounts.update(id, d) },
    deleteAccount:  (id)         => { set((s) => ({ accounts: s.accounts.filter((a) => a.id !== id) })); api.accounts.delete(id) },

    addTask:        (t)          => { set((s) => ({ tasks: [t, ...s.tasks] })); api.tasks.create(t) },
    updateTask:     (id, d)      => { set((s) => ({ tasks: s.tasks.map((t) => t.id === id ? { ...t, ...d } : t) })); api.tasks.update(id, d) },
    deleteTask:     (id)         => { set((s) => ({ tasks: s.tasks.filter((t) => t.id !== id) })); api.tasks.delete(id) },

    addCall:        (c)          => { set((s) => ({ calls: [c, ...s.calls] })); api.calls.create(c) },
    updateCall:     (id, d)      => { set((s) => ({ calls: s.calls.map((c) => c.id === id ? { ...c, ...d } : c) })); api.calls.update(id, d) },
    deleteCall:     (id)         => { set((s) => ({ calls: s.calls.filter((c) => c.id !== id) })); api.calls.delete(id) },

    addMeeting:     (m)          => { set((s) => ({ meetings: [m, ...s.meetings] })); api.meetings.create(m) },
    updateMeeting:  (id, d)      => { set((s) => ({ meetings: s.meetings.map((m) => m.id === id ? { ...m, ...d } : m) })); api.meetings.update(id, d) },
    deleteMeeting:  (id)         => { set((s) => ({ meetings: s.meetings.filter((m) => m.id !== id) })); api.meetings.delete(id) },

    addFeedPost:    (p)          => { set((s) => ({ feedPosts: [p, ...s.feedPosts] })); api.feedPosts.create(p) },
    deleteFeedPost: (id)         => { set((s) => ({ feedPosts: s.feedPosts.filter((p) => p.id !== id) })); api.feedPosts.delete(id) },

    addDocument:    (d)          => { set((s) => ({ documents: [d, ...s.documents] })); api.documents.create(d) },
    updateDocument: (id, d)      => { set((s) => ({ documents: s.documents.map((x) => x.id === id ? { ...x, ...d } : x) })); api.documents.update(id, d) },
    deleteDocument: (id)         => { set((s) => ({ documents: s.documents.filter((d) => d.id !== id) })); api.documents.delete(id) },

    notify: (msg, type = 'success') => set((s) => {
      const id = Date.now()
      setTimeout(() => get().dismissToast(id), 3500)
      return { toasts: [...s.toasts, { id, msg, type }] }
    }),
    dismissToast: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
    setLoading:   (loading) => set({ loading }),
  }
}, {
  name: 'crm-storage',
  partialize: (s) => ({
    contacts: s.contacts, leads: s.leads, deals: s.deals,
    activities: s.activities, accounts: s.accounts,
    tasks: s.tasks, calls: s.calls, meetings: s.meetings,
    feedPosts: s.feedPosts, documents: s.documents,
  }),
}))

function cap(s: string) { return s.charAt(0).toUpperCase() + s.slice(1) }
