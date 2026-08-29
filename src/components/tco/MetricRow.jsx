export function MetricRow({ label, value, unit, isLast }) {
  return (
    <div
      className={`flex items-center justify-between py-2.5 ${
        isLast ? "" : "border-border/70 border-b"
      }`}
    >
      <span className="text-muted-foreground text-sm">{label}</span>
      <span className="font-mono text-sm font-medium tabular-nums">
        {value}
        {unit ? <span className="text-muted-foreground ml-1 font-sans text-xs">{unit}</span> : null}
      </span>
    </div>
  )
}
