import type { ElementType } from 'react'
import { TrendingUp, TrendingDown, DollarSign, Target, Star, Award, Phone, Mail, CalendarDays, CheckSquare } from 'lucide-react'
import { useCRMStore } from '../store/useCRMStore'
import { formatCurrency } from '../lib/utils'
import Badge from '../components/ui/Badge'
import Avatar from '../components/ui/Avatar'
import SparkLine from '../components/charts/SparkLine'
import BarChart from '../components/charts/BarChart'
import DonutChart from '../components/charts/DonutChart'
import { monthlyData, leadSources } from '../data/mock'

const SPARK = {
  rev:   [82,95,76,110,98,125,118,135,142,128,155,168],
  pipe:  [55,62,48,71,65,80,75,85,90,78,98,105],
  leads: [8,11,7,14,12,16,15,18,20,17,22,25],
  win:   [22,28,20,35,30,40,38,45,50,42,55,60],
}

const ACT_CFG: Record<string, { icon: JSX.Element; cls: string }> = {
  call:    { icon: <Phone size={14} />,       cls: 'bg-blue-100 text-blue-600'    },
  email:   { icon: <Mail size={14} />,        cls: 'bg-purple-100 text-purple-600'},
  meeting: { icon: <CalendarDays size={14} />,cls: 'bg-orange-100 text-orange-600'},
  task:    { icon: <CheckSquare size={14} />, cls: 'bg-emerald-100 text-emerald-600'},
}

function KPICard({ title, value, change, up, Icon, iconBg, sparkData, sparkColor }: {
  title: string; value: string; change: string; up: boolean
  Icon: ElementType; iconBg: string; sparkData: number[]; sparkColor: string
}) {
  return (
    <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100/80 card-hover">
      <div className="flex items-start justify-between mb-3">
        <div>
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">{title}</p>
          <p className="text-2xl font-extrabold text-gray-900 mt-1 leading-none">{value}</p>
        </div>
        <div className={`p-2.5 rounded-xl ${iconBg}`}>
          <Icon size={20} className="text-white" />
        </div>
      </div>
      <div className="flex items-center justify-between mt-2">
        <div className={`flex items-center gap-1 text-xs font-semibold ${up ? 'text-emerald-600' : 'text-red-500'}`}>
          {up ? <TrendingUp size={13} /> : <TrendingDown size={13} />}
          <span>{change}</span>
          <span className="text-gray-400 font-normal ml-1">vs tháng trước</span>
        </div>
        <SparkLine data={sparkData} color={sparkColor} width={72} height={28} />
      </div>
    </div>
  )
}

export default function Dashboard() {
  const { deals, leads, activities } = useCRMStore()

  const totalRevenue  = deals.filter((d) => d.stage === 'won').reduce((s, d) => s + d.value, 0) + 1_680_000_000
  const pipeline      = deals.filter((d) => !['won','lost'].includes(d.stage)).reduce((s, d) => s + d.value, 0)
  const wonDeals      = deals.filter((d) => d.stage === 'won').length
  const winRate       = Math.round((wonDeals / deals.length) * 100)
  const newLeads      = leads.filter((l) => l.status === 'new').length + 15
  const topDeals      = deals.filter((d) => !['won','lost'].includes(d.stage)).sort((a, b) => b.value - a.value).slice(0, 5)
  const recentActs    = activities.slice(0, 6)

  return (
    <div className="p-3 md:p-6 space-y-4 md:space-y-5 fade-in">
      {/* KPI */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-3 md:gap-4">
        <KPICard title="Doanh thu tháng 12" value={formatCurrency(totalRevenue)} change="+12.5%" up Icon={DollarSign} iconBg="bg-blue-500" sparkData={SPARK.rev} sparkColor="#3b82f6" />
        <KPICard title="Pipeline value" value={formatCurrency(pipeline)} change="+8.3%" up Icon={Target} iconBg="bg-emerald-500" sparkData={SPARK.pipe} sparkColor="#10b981" />
        <KPICard title="Leads mới" value={String(newLeads)} change="+18.2%" up Icon={Star} iconBg="bg-violet-500" sparkData={SPARK.leads} sparkColor="#8b5cf6" />
        <KPICard title="Tỷ lệ thắng" value={`${winRate}%`} change="-2.1%" up={false} Icon={Award} iconBg="bg-orange-500" sparkData={SPARK.win} sparkColor="#f59e0b" />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3 md:gap-4">
        <div className="lg:col-span-2 bg-white rounded-2xl p-4 md:p-5 shadow-sm border border-gray-100/80">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-bold text-gray-800">Doanh thu theo tháng</h3>
              <p className="text-xs text-gray-400 mt-0.5">So sánh thực tế vs target (triệu đồng)</p>
            </div>
            <div className="flex items-center gap-4 text-xs text-gray-500">
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded bg-blue-500 inline-block" />Thực tế
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded bg-gray-200 inline-block" />Target
              </span>
            </div>
          </div>
          <BarChart data={monthlyData} />
        </div>

        <div className="bg-white rounded-2xl p-4 md:p-5 shadow-sm border border-gray-100/80">
          <div className="mb-4">
            <h3 className="font-bold text-gray-800">Nguồn Lead</h3>
            <p className="text-xs text-gray-400 mt-0.5">Tháng 12/2026</p>
          </div>
          <DonutChart data={leadSources} />
        </div>
      </div>

      {/* Bottom */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 md:gap-4">
        {/* Activities */}
        <div className="bg-white rounded-2xl p-4 md:p-5 shadow-sm border border-gray-100/80">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-gray-800">Hoạt động gần đây</h3>
          </div>
          <div className="space-y-2">
            {recentActs.map((a) => {
              const cfg = ACT_CFG[a.type]
              return (
                <div key={a.id} className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-gray-50 transition-colors">
                  <div className={`p-2 rounded-lg flex-shrink-0 ${cfg.cls}`}>{cfg.icon}</div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-gray-700 truncate">{a.title}</p>
                    <p className="text-xs text-gray-400">{a.contact} · {a.date}</p>
                  </div>
                  <Badge status={a.status} label={a.status === 'completed' ? 'Xong' : 'Sắp tới'} />
                </div>
              )
            })}
          </div>
        </div>

        {/* Top Deals */}
        <div className="bg-white rounded-2xl p-4 md:p-5 shadow-sm border border-gray-100/80">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-gray-800">Top Deals Pipeline</h3>
          </div>
          <div className="space-y-3">
            {topDeals.map((d) => (
              <div key={d.id} className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-gray-50 transition-colors">
                <Avatar name={d.company} id={d.id} size={34} />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-gray-700 truncate">{d.title}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <div className="flex-1 bg-gray-100 rounded-full h-1.5">
                      <div className="h-1.5 rounded-full bg-blue-500 transition-all" style={{ width: `${d.probability}%` }} />
                    </div>
                    <span className="text-xs text-gray-400 w-7">{d.probability}%</span>
                  </div>
                </div>
                <span className="text-sm font-extrabold text-gray-800 whitespace-nowrap">{formatCurrency(d.value)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
