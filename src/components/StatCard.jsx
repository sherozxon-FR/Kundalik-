export default function StatCard({ icon: Icon, label, value, sub, gradient = 'from-brand-500 to-brand-600', trend }) {
  return (
    <div className={`relative overflow-hidden rounded-2xl p-5 text-white shadow-soft bg-gradient-to-br ${gradient}`}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-white/80 text-sm font-medium">{label}</p>
          <p className="text-3xl font-bold mt-1">{value}</p>
          {sub && <p className="text-white/70 text-xs mt-1">{sub}</p>}
        </div>
        {Icon && (
          <div className="p-2.5 rounded-xl bg-white/20">
            <Icon size={22} />
          </div>
        )}
      </div>
      {trend != null && (
        <p className="text-xs mt-3 text-white/80">
          {trend >= 0 ? '▲' : '▼'} {Math.abs(trend)}% o'tgan davrga nisbatan
        </p>
      )}
      <Icon aria-hidden className="absolute -right-4 -bottom-4 opacity-10" size={90} />
    </div>
  )
}
