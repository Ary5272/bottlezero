import Icon from './Icon'

const TYPE_ICON = { total: 'bottle', streak: 'flame', daily_goal: 'target' }

function shortNumber(n) {
  return n >= 1000 ? `${n / 1000}k` : `${n}`
}

export default function BadgeCard({ badge }) {
  const { type, threshold, name, description, unlocked, progress } = badge

  return (
    <div className={`rounded-2xl p-3.5 border text-center transition-colors ${
      unlocked ? 'bg-surface border-line' : 'bg-canvas border-line'
    }`}>
      <div className={`mx-auto mb-2 flex flex-col items-center justify-center w-14 h-14 rounded-full border-2 ${
        unlocked ? 'border-accent bg-accent-soft text-accent' : 'border-line text-faint'
      }`}>
        <Icon name={TYPE_ICON[type] || 'leaf'} size={13} stroke={2.2} />
        <span className={`font-display text-[17px] font-bold leading-none mt-0.5 tabular-nums ${unlocked ? 'text-ink' : 'text-faint'}`}>
          {shortNumber(threshold)}
        </span>
      </div>
      <p className={`font-semibold text-[13px] leading-tight ${unlocked ? 'text-ink' : 'text-muted'}`}>{name}</p>
      <p className="text-[11px] text-faint mt-0.5 leading-snug">{description}</p>
      {unlocked ? (
        <span className="inline-flex items-center gap-1 mt-2 text-[11px] font-medium text-accent">
          <Icon name="check" size={12} stroke={2.4} /> Earned
        </span>
      ) : (
        <div className="mt-2.5 h-1 bg-line rounded-full overflow-hidden">
          <div className="h-full bg-faint/60 rounded-full" style={{ width: `${Math.round(progress * 100)}%` }} />
        </div>
      )}
    </div>
  )
}
