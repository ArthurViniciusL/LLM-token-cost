import { TrendingDown } from "lucide-react"
import { fmtUSD } from "@/lib/format"

export function RecommendationBanner({ cheapest, savings, priciest, justification }) {
  return (
    <div className="bg-primary text-primary-foreground relative flex flex-col gap-4 overflow-hidden rounded-xl p-6 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <p className="text-primary-foreground/70 text-xs font-medium tracking-wide uppercase">
          Modalidade recomendada
        </p>
        <p className="mt-1 text-xl font-semibold">{cheapest.name}</p>
        <p className="text-primary-foreground/80 mt-1 max-w-xl text-sm">
          {justification || `${fmtUSD(cheapest.cost)} por mês — a opção de menor custo entre as modalidades avaliadas.`}
        </p>
      </div>
      <div className="flex items-center gap-3 sm:border-l sm:border-primary-foreground/20 sm:pl-6">
        <div className="bg-primary-foreground/15 flex size-10 shrink-0 items-center justify-center rounded-full">
          <TrendingDown className="size-5" />
        </div>
        <div>
          <p className="text-primary-foreground/70 text-xs">
            {priciest.key === cheapest.key ? "Economia potencial" : `Economia vs. ${priciest.name}`}
          </p>
          <p className="font-mono text-lg font-semibold tabular-nums">
            {fmtUSD(savings)}
            <span className="text-primary-foreground/70 ml-1 text-xs font-normal">/mês</span>
          </p>
        </div>
      </div>
    </div>
  )
}
