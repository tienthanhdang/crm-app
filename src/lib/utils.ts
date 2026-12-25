export const formatCurrency = (v: number): string => {
  if (v >= 1_000_000_000) return (v / 1_000_000_000).toFixed(1) + ' tỷ'
  if (v >= 1_000_000)     return Math.round(v / 1_000_000) + ' tr'
  return v.toLocaleString('vi-VN') + 'đ'
}

export const getInitials = (name: string): string =>
  name.split(' ').filter(Boolean).map((n) => n[0]).slice(-2).join('').toUpperCase()

const COLORS = ['#3b82f6','#10b981','#f59e0b','#ef4444','#8b5cf6','#06b6d4','#ec4899','#14b8a6','#f97316','#6366f1']
export const avatarColor = (id: string | number): string => COLORS[Number(id) % COLORS.length]

export const statusBadge: Record<string, string> = {
  active:    'bg-emerald-100 text-emerald-700',
  inactive:  'bg-gray-100 text-gray-500',
  new:       'bg-blue-100 text-blue-700',
  contacted: 'bg-yellow-100 text-yellow-700',
  qualified: 'bg-purple-100 text-purple-700',
  lost:      'bg-red-100 text-red-600',
  won:       'bg-emerald-100 text-emerald-700',
  completed: 'bg-emerald-100 text-emerald-700',
  upcoming:  'bg-blue-100 text-blue-700',
}

export const stageConfig: Record<string, { label: string; dot: string; border: string; bg: string }> = {
  prospect:    { label: 'Prospect',     dot: 'bg-slate-400',   border: 'border-slate-200',   bg: 'bg-slate-50/60'    },
  qualified:   { label: 'Qualified',    dot: 'bg-blue-500',    border: 'border-blue-200',    bg: 'bg-blue-50/60'     },
  proposal:    { label: 'Proposal',     dot: 'bg-amber-500',   border: 'border-amber-200',   bg: 'bg-amber-50/60'    },
  negotiation: { label: 'Negotiation',  dot: 'bg-purple-500',  border: 'border-purple-200',  bg: 'bg-purple-50/60'   },
  won:         { label: 'Won',          dot: 'bg-emerald-500', border: 'border-emerald-200', bg: 'bg-emerald-50/60'  },
  lost:        { label: 'Lost',         dot: 'bg-red-500',     border: 'border-red-200',     bg: 'bg-red-50/60'      },
}

export const cn = (...classes: (string | undefined | false | null)[]): string =>
  classes.filter(Boolean).join(' ')
