import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Contact, Lead, Deal, Activity, Account } from '../types'
import { mockContacts, mockLeads, mockDeals, mockActivities } from '../data/mock'
import { api } from '../lib/api'

interface Toast {
  id: number
  msg: string
  type: 'success' | 'error' | 'info'
}

interface CRMState {
  contacts: Contact[]
  leads: Lead[]
  deals: Deal[]
  activities: Activity[]
  accounts: Account[]
  toasts: Toast[]
  loading: boolean

  setContacts: (c: Contact[]) => void
  addContact: (c: Contact) => void
  updateContact: (id: string, data: Partial<Contact>) => void
  deleteContact: (id: string) => void

  setLeads: (l: Lead[]) => void
  addLead: (l: Lead) => void
  updateLead: (id: string, data: Partial<Lead>) => void
  deleteLead: (id: string) => void

  setDeals: (d: Deal[]) => void
  addDeal: (d: Deal) => void
  updateDeal: (id: string, data: Partial<Deal>) => void
  deleteDeal: (id: string) => void

  setActivities: (a: Activity[]) => void
  addActivity: (a: Activity) => void
  updateActivity: (id: string, data: Partial<Activity>) => void

  addAccount: (a: Account) => void
  updateAccount: (id: string, data: Partial<Account>) => void
  deleteAccount: (id: string) => void

  notify: (msg: string, type?: 'success' | 'error' | 'info') => void
  dismissToast: (id: number) => void
  setLoading: (v: boolean) => void
}

export const useCRMStore = create<CRMState>()(persist((set, get) => {
  // Load from Supabase on init if configured
  if (api.isConfigured()) {
    Promise.all([
      api.contacts.list(),
      api.leads.list(),
      api.deals.list(),
      api.activities.list(),
    ]).then(([contacts, leads, deals, activities]) => {
      set({
        contacts:   contacts   ?? mockContacts,
        leads:      leads      ?? mockLeads,
        deals:      deals      ?? mockDeals,
        activities: activities ?? mockActivities,
      })
    })
  }

  return {
    contacts:   mockContacts,
    leads:      mockLeads,
    deals:      mockDeals,
    activities: mockActivities,
    accounts:   [],
    toasts:     [],
    loading:    false,

    setContacts: (contacts) => set({ contacts }),
    addContact: (c) => {
      set((s) => ({ contacts: [c, ...s.contacts] }))
      api.contacts.create(c)
    },
    updateContact: (id, data) => {
      set((s) => ({ contacts: s.contacts.map((c) => c.id === id ? { ...c, ...data } : c) }))
      api.contacts.update(id, data)
    },
    deleteContact: (id) => {
      set((s) => ({ contacts: s.contacts.filter((c) => c.id !== id) }))
      api.contacts.delete(id)
    },

    setLeads: (leads) => set({ leads }),
    addLead: (l) => {
      set((s) => ({ leads: [l, ...s.leads] }))
      api.leads.create(l)
    },
    updateLead: (id, data) => {
      set((s) => ({ leads: s.leads.map((l) => l.id === id ? { ...l, ...data } : l) }))
      api.leads.update(id, data)
    },
    deleteLead: (id) => {
      set((s) => ({ leads: s.leads.filter((l) => l.id !== id) }))
      api.leads.delete(id)
    },

    setDeals: (deals) => set({ deals }),
    addDeal: (d) => {
      set((s) => ({ deals: [d, ...s.deals] }))
      api.deals.create(d)
    },
    updateDeal: (id, data) => {
      set((s) => ({ deals: s.deals.map((d) => d.id === id ? { ...d, ...data } : d) }))
      api.deals.update(id, data)
    },
    deleteDeal: (id) => {
      set((s) => ({ deals: s.deals.filter((d) => d.id !== id) }))
      api.deals.delete(id)
    },

    setActivities: (activities) => set({ activities }),
    addActivity: (a) => {
      set((s) => ({ activities: [a, ...s.activities] }))
      api.activities.create(a)
    },
    updateActivity: (id, data) => {
      set((s) => ({ activities: s.activities.map((a) => a.id === id ? { ...a, ...data } : a) }))
      api.activities.update(id, data)
    },

    addAccount:    (a)        => set((s) => ({ accounts: [a, ...s.accounts] })),
    updateAccount: (id, data) => set((s) => ({ accounts: s.accounts.map((a) => a.id === id ? { ...a, ...data } : a) })),
    deleteAccount: (id)       => set((s) => ({ accounts: s.accounts.filter((a) => a.id !== id) })),

    notify: (msg, type = 'success') =>
      set((s) => {
        const id = Date.now()
        setTimeout(() => get().dismissToast(id), 3500)
        return { toasts: [...s.toasts, { id, msg, type }] }
      }),

    dismissToast: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
    setLoading: (loading) => set({ loading }),
  }
}, {
  name: 'crm-storage',
  partialize: (s) => ({ contacts: s.contacts, leads: s.leads, deals: s.deals, activities: s.activities, accounts: s.accounts }),
}))
