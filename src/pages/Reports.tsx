import { TrendingUp, TrendingDown } from 'lucide-react'
import { useCRMStore } from '../store/useCRMStore'
import { formatCurrency, stageConfig } from '../lib/utils'
import { monthlyData, leadSources } from '../data/mock'

const Q_DATA = [
  { q:'Q1/2026', revenue:2530, leads:135, won:26 },
  { q:'Q2/2026', revenue:3330, leads:186, won:42 },
  { q:'Q3/2026', revenue:3950, leads:220, won:53 },
  { q:'Q4/2026', revenue:4510, leads:251, won:64 },
]

export default function Reports() {
  const { deals } = useCRMStore()

  const totalRevYTD = monthlyData.reduce((s, d) => s + d.revenue, 0)
  const avgMonthly  = Math.round(totalRevYTD / 12)
  const totalLeads  = monthlyData.reduce((s, d) => s + d.leads, 0)
  const wonDeals    = deals.filter((d) => d.stage === 'won').length
  const winRate     = Math.round((wonDeals / deals.length) * 100)
  const maxQ        = Math.max(...Q_DATA.map((d) => d.revenue))
  const totalSrc    = leadSources.reduce((s, d) => s + d.count, 0)

  return (
    <div className="p-3 md:p-6 fade-in space-y-4 md:space-y-5">
      {/* KPI */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-3 md:gap-4">
        {[
          { l:'Doanh thu YTD',    v:`${totalRevYTD.toLocaleString()}tr`,  c:'+24.5%', up:true  },
          { l:'Trung bình/tháng', v:`${avgMonthly.toLocaleString()}tr`,    c:'+12.3%', up:true  },
          { l:'Tổng Leads 2026',  v:String(totalLeads),                    c:'+31.2%', up:true  },
          { l:'Tỷ lệ thắng',     v:`${winRate}%`,                         c:'-2.1%',  up:false },
        ].map((m, i) => (
          <div key={i} className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
            <p className="text-xs text-gray-400 font-bold uppercase tracking-wider">{m.l}</p>
            <p className="text-2xl font-extrabold text-gray-900 mt-1">{m.v}</p>
            <div className={`flex items-center gap-1 text-xs mt-2 font-bold ${m.up ? 'text-emerald-600' : 'text-red-500'}`}>
              {m.up ? <TrendingUp size={13} /> : <TrendingDown size={13} />}
              {m.c} <span className="text-gray-400 font-normal ml-1">vs 2025</span>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-5">
        {/* Quarterly */}
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
          <h3 className="font-bold text-gray-800 mb-1">Hiệu suất theo Quý 2026</h3>
          <p className="text-xs text-gray-400 mb-5">Doanh thu & Leads</p>
          <div className="space-y-5">
            {Q_DATA.map((q, i) => (
              <div key={i}>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-sm font-bold text-gray-700">{q.q}</span>
                  <div className="flex items-center gap-4 text-xs font-semibold">
                    <span className="text-gray-400">{q.leads} leads</span>
                    <span className="text-gray-900">{q.revenue.toLocaleString()}tr</span>
                  </div>
                </div>
                <div className="bg-gray-100 rounded-full h-2.5">
                  <div className="h-2.5 rounded-full bg-gradient-to-r from-blue-400 to-blue-600" style={{ width: `${(q.revenue / maxQ) * 100}%`, transition: 'width .6s ease' }} />
                </div>
                <p className="text-xs text-emerald-600 mt-1 font-semibold">{q.won} deals won</p>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-4">
          {/* Lead sources */}
          <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
            <h3 className="font-bold text-gray-800 mb-4">Hiệu quả Nguồn Lead</h3>
            <div className="space-y-3">
              {[...leadSources].sort((a, b) => b.count - a.count).map((ls, i) => {
                const pct = Math.round((ls.count / totalSrc) * 100)
                return (
                  <div key={i} className="flex items-center gap-3">
                    <span className="text-xs text-gray-600 font-semibold w-20">{ls.source}</span>
                    <div className="flex-1 bg-gray-100 rounded-full h-2">
                      <div className="h-2 rounded-full" style={{ width: `${pct}%`, background: ls.color }} />
                    </div>
                    <span className="text-xs text-gray-400 w-7 text-right">{pct}%</span>
                    <span className="text-xs font-extrabold text-gray-800 w-5 text-right">{ls.count}</span>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Deals by stage */}
          <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
            <h3 className="font-bold text-gray-800 mb-4">Phân bổ Deals theo Stage</h3>
            <div className="space-y-2.5">
              {Object.entries(stageConfig).map(([stage, cfg]) => {
                const count = deals.filter((d) => d.stage === stage).length
                return (
                  <div key={stage} className="flex items-center gap-3">
                    <div className={`w-2 h-2 rounded-full flex-shrink-0 ${cfg.dot}`} />
                    <span className="text-xs text-gray-600 font-semibold w-24">{cfg.label}</span>
                    <div className="flex-1 bg-gray-100 rounded-full h-1.5">
                      <div className={`h-1.5 rounded-full ${cfg.dot}`} style={{ width: `${(count / deals.length) * 100}%` }} />
                    </div>
                    <span className="text-xs font-extrabold text-gray-700 w-5 text-right">{count}</span>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Monthly table */}
      <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
        <h3 className="font-bold text-gray-800 mb-4">Xu hướng theo tháng 2026</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100">
                {['Tháng','Doanh thu (tr)','Target (tr)','Leads','Deals mới','% Đạt'].map((h, i) => (
                  <th key={i} className="text-left text-xs font-bold text-gray-400 pb-3 pr-6 uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {monthlyData.map((m, i) => {
                const pct = Math.round((m.revenue / m.target) * 100)
                return (
                  <tr key={i} className="hover:bg-gray-50/70 transition-colors">
                    <td className="py-2.5 pr-6 font-bold text-gray-700">{m.month}/2026</td>
                    <td className="py-2.5 pr-6 font-extrabold text-gray-900">{m.revenue.toLocaleString()}</td>
                    <td className="py-2.5 pr-6 text-gray-400 font-medium">{m.target.toLocaleString()}</td>
                    <td className="py-2.5 pr-6 text-gray-600 font-medium">{m.leads}</td>
                    <td className="py-2.5 pr-6 text-gray-600 font-medium">{m.deals}</td>
                    <td className="py-2.5">
                      <div className="flex items-center gap-2">
                        <div className="w-20 bg-gray-100 rounded-full h-2">
                          <div className={`h-2 rounded-full ${pct >= 100 ? 'bg-emerald-500' : 'bg-blue-500'}`} style={{ width: `${Math.min(pct, 100)}%` }} />
                        </div>
                        <span className={`text-xs font-extrabold ${pct >= 100 ? 'text-emerald-600' : 'text-blue-600'}`}>{pct}%</span>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
