import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import { fmtUSD } from "@/lib/format"

export function ModalityComparison({ modalities, cheapestKey }) {
  const maxCost = Math.max(...modalities.map((m) => m.cost), 1)

  return (
    <div className="flex flex-col gap-3">
      {modalities.map((m) => {
        const isBest = m.key === cheapestKey
        const pct = Math.max((m.cost / maxCost) * 100, 2)
        return (
          <div
            key={m.key}
            className={cn(
              "relative overflow-hidden rounded-lg border p-4 transition-colors",
              isBest
                ? "border-primary/40 bg-accent"
                : "border-border bg-card"
            )}
          >
            <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  <p className="text-foreground text-sm font-medium">{m.name}</p>
                  {isBest ? (
                    <Badge variant="success" className="shrink-0">
                      Mais econômica
                    </Badge>
                  ) : null}
                  {m.badge ? (
                    <Badge variant="outline" className="text-muted-foreground shrink-0">
                      {m.badge}
                    </Badge>
                  ) : null}
                </div>
                <p className="text-muted-foreground mt-0.5 text-xs">{m.note}</p>
              </div>
              <p
                className={cn(
                  "shrink-0 font-mono text-lg font-semibold tabular-nums",
                  isBest ? "text-primary" : "text-foreground"
                )}
              >
                {fmtUSD(m.cost)}
                <span className="text-muted-foreground ml-1 text-xs font-normal">/mês</span>
              </p>
            </div>
            <div className="bg-muted mt-3 h-1.5 w-full overflow-hidden rounded-full">
              <div
                className={cn(
                  "h-full rounded-full transition-all",
                  isBest ? "bg-primary" : "bg-muted-foreground/40"
                )}
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>
        )
      })}
    </div>
  )
}
