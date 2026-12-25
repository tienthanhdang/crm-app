import { Check } from 'lucide-react'
import { useCRMStore } from '../../store/useCRMStore'

export default function ToastContainer() {
  const { toasts, dismissToast } = useCRMStore()
  return (
    <div className="fixed bottom-6 right-6 z-50 space-y-2">
      {toasts.map((t) => (
        <div
          key={t.id}
          className="toast-in bg-slate-800 text-white px-5 py-3.5 rounded-2xl shadow-2xl flex items-center gap-3 max-w-xs cursor-pointer"
          onClick={() => dismissToast(t.id)}
        >
          <div className="w-5 h-5 bg-emerald-400 rounded-full flex items-center justify-center flex-shrink-0">
            <Check size={12} />
          </div>
          <p className="text-sm font-semibold">{t.msg}</p>
        </div>
      ))}
    </div>
  )
}
