import { statusBadge } from '../../lib/utils'

interface Props {
  status: string
  label: string
}

export default function Badge({ status, label }: Props) {
  const cls = statusBadge[status] || 'bg-gray-100 text-gray-600'
  return (
    <span className={`inline-flex items-center text-xs font-semibold px-2.5 py-1 rounded-full ${cls}`}>
      {label}
    </span>
  )
}
