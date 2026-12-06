import MapView, { TYPE_COLORS, TYPE_LABELS, BROKEN_COLOR } from '../components/MapView'
import PageHeader from '../components/PageHeader'

export default function Map() {
  return (
    <div className="max-w-xl mx-auto px-4 py-5 pb-8 flex flex-col gap-5">
      <PageHeader title="Refill map" subtitle="Fountains and refill stations near you" />

      <div className="rounded-2xl border border-line overflow-hidden h-[58dvh] min-h-72">
        <MapView />
      </div>

      <div className="flex flex-wrap gap-x-4 gap-y-1.5">
        {Object.entries(TYPE_LABELS).map(([type, label]) => (
          <span key={type} className="inline-flex items-center gap-1.5 text-xs text-muted">
            <span className="w-2.5 h-2.5 rounded-full" style={{ background: TYPE_COLORS[type] }} />
            {label}
          </span>
        ))}
        <span className="inline-flex items-center gap-1.5 text-xs text-muted">
          <span className="w-2.5 h-2.5 rounded-full" style={{ background: BROKEN_COLOR }} />
          Reported broken
        </span>
      </div>
      <p className="text-xs text-faint -mt-3">Tap a fountain to see if it works, or rate it yourself.</p>
    </div>
  )
}
