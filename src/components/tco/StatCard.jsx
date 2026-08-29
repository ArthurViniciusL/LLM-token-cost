import { cn } from "@/lib/utils"

export function StatCard({ icon: Icon, label, value, suffix, className }) {
  return (
    <div
      className={cn(
        "border-border bg-card flex flex-col gap-2 rounded-lg border p-4",
        className
      )}
    >
      <div className="text-muted-foreground flex items-center gap-2 text-xs font-medium tracking-wide uppercase">
        {Icon ? <Icon className="size-3.5" /> : null}
        {label}
      </div>
      <div className="flex items-baseline gap-1">
        <span className="font-mono text-2xl font-semibold tabular-nums">{value}</span>
        {suffix ? (
          <span className="text-muted-foreground text-xs">{suffix}</span>
        ) : null}
      </div>
    </div>
  )
}
