import Icon from './Icon'
import AnimatedNumber from './AnimatedNumber'

export default function StatCard({ icon, label, value, unit, accent = false, animate = true, className = '' }) {
  const isNumber = typeof value === 'number'
  return (
    <div className={`p-4 ${className}`}>
      <p className="text-[12px] text-muted flex items-center gap-1.5">
        <Icon name={icon} size={14} stroke={2} className={accent ? 'text-accent' : 'text-faint'} />
        {label}
      </p>
      <div className="flex items-baseline gap-1 mt-2">
        <span className="font-display text-[30px] font-bold text-ink tabular-nums leading-none">
          {isNumber && animate ? <AnimatedNumber value={value} /> : value}
        </span>
        {unit && <span className="text-xs text-faint">{unit}</span>}
      </div>
    </div>
  )
}
