import Modal from './Modal'
import { AlertTriangle } from 'lucide-react'

export default function ConfirmDialog({ open, onClose, onConfirm, title = 'Ishonchingiz komilmi?', message, confirmText = 'O\'chirish' }) {
  return (
    <Modal open={open} onClose={onClose} title={title} size="sm"
      footer={
        <>
          <button className="btn-ghost" onClick={onClose}>Bekor qilish</button>
          <button className="btn-danger" onClick={() => { onConfirm(); onClose() }}>{confirmText}</button>
        </>
      }>
      <div className="flex gap-3 items-start">
        <div className="p-2 rounded-xl bg-rose-100 dark:bg-rose-500/20 text-rose-600 dark:text-rose-400">
          <AlertTriangle size={20} />
        </div>
        <p className="text-slate-600 dark:text-slate-300 text-sm pt-1">{message}</p>
      </div>
    </Modal>
  )
}
