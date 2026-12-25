import { useCRMStore } from '../store/useCRMStore'
import { formatCurrency, stageConfig } from '../lib/utils'
import type { DealStage } from '../types'
import Avatar from '../components/ui/Avatar'
import { Target, Award, DollarSign } from 'lucide-react'

const STAGES: DealStage[] = ['prospect','qualified','proposal','negotiation','won','lost']
const NEXT_STAGE: Partial<Record<DealStage, DealStage>> = {
  prospect: 'qualified', qualified: 'proposal', proposal: 'negotiation', negotiation: 'won',
}
const PROB: Record<DealStage, number> = { prospect:20, qualified:40, proposal:60, negotiation:80, won:100, lost:0 }

export default function Deals() {
  const { deals, updateDeal, notify } = useCRMStore()

  const byStage  = (s: DealStage) => deals.filter((d) => d.stage === s)
  const sumStage = (s: DealStage) => byStage(s).reduce((acc, d) => acc + d.value, 0)

  const advance = (dealId: string, current: DealStage) => {
    const next = NEXT_STAGE[current]
    if (!next) return
    updateDeal(dealId, { stage: next, probability: PROB[next] })
    const cfg = stageConfig[next]
    notify(`Deal → ${cfg.label}!`)
  }

  const pipeline = deals.filter((d) => !['won','lost'].includes(d.stage)).reduce((s, d) => s + d.value, 0)
  const wonVal   = deals.filter((d) => d.stage === 'won').reduce((s, d) => s + d.value, 0)
  const openDeals= deals.filter((d) => !['won','lost'].includes(d.stage)).length

  return (
    <div className="p-3 md:p-6 fade-in">
      {/* Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-5">
        {[
          { label:'Pipeline đang mở', value:formatCurrency(pipeline), Icon:Target, bg:'bg-blue-50', ic:'text-blue-600' },
          { label:'Đã thắng (tháng)', value:formatCurrency(wonVal),   Icon:Award,  bg:'bg-emerald-50', ic:'text-emerald-600' },
          { label:'Deals đang mở',    value:`${openDeals} deals`,      Icon:DollarSign, bg:'bg-orange-50', ic:'text-orange-600' },
        ].map((s, i) => (
          <div key={i} className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm flex items-center gap-3">
            <div className={`p-2.5 rounded-xl ${s.bg}`}><s.Icon size={20} className={s.ic} /></div>
            <div>
              <p className="text-xs text-gray-400 font-semibold">{s.label}</p>
              <p className="font-extrabold text-gray-800">{s.value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Kanban */}
      <div className="flex gap-3 overflow-x-auto pb-3">
        {STAGES.map((stage) => {
          const cfg = stageConfig[stage]
          const cards = byStage(stage)
          return (
            <div key={stage} className="flex-shrink-0 w-56">
              <div className="flex items-center justify-between mb-3 px-1">
                <div className="flex items-center gap-2">
                  <div className={`w-2.5 h-2.5 rounded-full ${cfg.dot}`} />
                  <span className="text-sm font-bold text-gray-700">{cfg.label}</span>
                  <span className="text-xs bg-gray-100 text-gray-500 px-1.5 py-0.5 rounded-full font-bold">{cards.length}</span>
                </div>
                <span className="text-xs text-gray-400 font-semibold">{formatCurrency(sumStage(stage))}</span>
              </div>

              <div className="space-y-2.5 min-h-32">
                {cards.map((deal) => (
                  <div key={deal.id} className={`bg-white rounded-2xl p-4 shadow-sm border ${cfg.border} kanban-card cursor-pointer group`}>
                    <p className="text-sm font-bold text-gray-800 leading-snug mb-2">{deal.title}</p>
                    <div className="flex items-center gap-1.5 mb-3">
                      <Avatar name={deal.company} id={deal.id} size={18} />
                      <span className="text-xs text-gray-500 truncate">{deal.company}</span>
                    </div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-extrabold text-gray-900">{formatCurrency(deal.value)}</span>
                      <div className="flex items-center gap-1">
                        <div className="w-14 bg-gray-100 rounded-full h-1.5">
                          <div className="h-1.5 rounded-full bg-blue-400" style={{ width: `${deal.probability}%` }} />
                        </div>
                        <span className="text-xs text-gray-400">{deal.probability}%</span>
                      </div>
                    </div>
                    <div className="flex items-center justify-between pt-2 border-t border-gray-100">
                      <span className="text-xs text-gray-400">{deal.close_date}</span>
                      {NEXT_STAGE[stage] && (
                        <button
                          onClick={() => advance(deal.id, stage)}
                          className="text-xs px-2 py-1 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 font-bold opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          Next →
                        </button>
                      )}
                    </div>
                  </div>
                ))}
                {cards.length === 0 && (
                  <div className="border-2 border-dashed border-gray-150 rounded-2xl p-5 text-center">
                    <p className="text-xs text-gray-300 font-medium">Chưa có deal</p>
                  </div>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
