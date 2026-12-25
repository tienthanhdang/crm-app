import { create } from 'zustand'
import type { Contact, Lead, Deal, Activity } from '../types'
import { mockContacts, mockLeads, mockDeals, mockActivities } from '../data/mock'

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
  toasts: Toast[]
  loading: boolean

  // Actions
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

  notify: (msg: string, type?: 'success' | 'error' | 'info') => void
  dismissToast: (id: number) => void
  setLoading: (v: boolean) => void
}

export const useCRMStore = create<CRMState>((set) => ({
  contacts:   mockContacts,
  leads:      mockLeads,
  deals:      mockDeals,
  activities: mockActivities,
  toasts:     [],
  loading:    false,

  setContacts:    (contacts)        => set({ contacts }),
  addContact:     (c)               => set((s) => ({ contacts: [c, ...s.contacts] })),
  updateContact:  (id, data)        => set((s) => ({ contacts: s.contacts.map((c) => c.id === id ? { ...c, ...data } : c) })),
  deleteContact:  (id)              => set((s) => ({ contacts: s.contacts.filter((c) => c.id !== id) })),

  setLeads:    (leads)       => set({ leads }),
  addLead:     (l)           => set((s) => ({ leads: [l, ...s.leads] })),
  updateLead:  (id, data)    => set((s) => ({ leads: s.leads.map((l) => l.id === id ? { ...l, ...data } : l) })),
  deleteLead:  (id)          => set((s) => ({ leads: s.leads.filter((l) => l.id !== id) })),

  setDeals:    (deals)       => set({ deals }),
  addDeal:     (d)           => set((s) => ({ deals: [d, ...s.deals] })),
  updateDeal:  (id, data)    => set((s) => ({ deals: s.deals.map((d) => d.id === id ? { ...d, ...data } : d) })),
  deleteDeal:  (id)          => set((s) => ({ deals: s.deals.filter((d) => d.id !== id) })),

  setActivities:   (activities) => set({ activities }),
  addActivity:     (a)          => set((s) => ({ activities: [a, ...s.activities] })),
  updateActivity:  (id, data)   => set((s) => ({ activities: s.activities.map((a) => a.id === id ? { ...a, ...data } : a) })),

  notify: (msg, type = 'success') =>
    set((s) => {
      const id = Date.now()
      setTimeout(() => s.dismissToast(id), 3500)
      return { toasts: [...s.toasts, { id, msg, type }] }
    }),

  dismissToast: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
  setLoading: (loading) => set({ loading }),
}))
