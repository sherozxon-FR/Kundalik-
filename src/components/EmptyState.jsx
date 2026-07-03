export default function EmptyState({ icon: Icon, title, hint, action }) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-14 px-4">
      {Icon && (
        <div className="p-4 rounded-2xl bg-slate-100 dark:bg-slate-700/50 text-slate-400 mb-4">
          <Icon size={30} />
        </div>
      )}
      <p className="font-semibold text-slate-700 dark:text-slate-200">{title}</p>
      {hint && <p className="text-sm text-slate-400 mt-1 max-w-xs">{hint}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  )
}
