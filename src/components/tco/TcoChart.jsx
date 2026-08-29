import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"
import { fmtUSD } from "@/lib/format"

const SHORT_NAMES = {
  payg: "Pay-As-You-Go",
  assignature: "Assinatura",
  dedicated: "Infra Local",
}

function ChartTooltip({ active, payload }) {
  if (!active || !payload?.length) return null
  const p = payload[0].payload
  return (
    <div className="border-border bg-popover text-popover-foreground rounded-md border px-3 py-2 text-xs shadow-md">
      <p className="font-medium">{p.fullName}</p>
      <p className="text-muted-foreground font-mono">{fmtUSD(p.cost)}/mês</p>
    </div>
  )
}

export function TcoChart({ modalities, cheapestKey }) {
  const data = modalities.map((m) => ({
    name: SHORT_NAMES[m.key] ?? m.name,
    fullName: m.name,
    cost: Number(m.cost.toFixed(2)),
    key: m.key,
  }))

  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" />
          <XAxis
            dataKey="name"
            interval={0}
            tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
            axisLine={{ stroke: "var(--border)" }}
            tickLine={false}
          />
          <YAxis
            tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
            axisLine={false}
            tickLine={false}
            tickFormatter={(v) => `$${v}`}
            width={56}
          />
          <Tooltip cursor={{ fill: "var(--muted)" }} content={<ChartTooltip />} />
          <Bar dataKey="cost" radius={[6, 6, 0, 0]} maxBarSize={64}>
            {data.map((d) => (
              <Cell
                key={d.key}
                fill={d.key === cheapestKey ? "var(--primary)" : "var(--muted-foreground)"}
                fillOpacity={d.key === cheapestKey ? 1 : 0.35}
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
