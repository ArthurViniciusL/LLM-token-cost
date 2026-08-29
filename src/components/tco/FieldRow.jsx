import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { cn } from "@/lib/utils"

export function FieldRow({ id, label, unit, value, onChange, step = 1, min = 0, prefix, hint }) {
  return (
    <div className="grid grid-cols-1 gap-1.5">
      <Label htmlFor={id} className="text-foreground/80 text-[13px] font-normal">
        {label}
      </Label>
      <div className="relative">
        {prefix ? (
          <span className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 font-mono text-sm">
            {prefix}
          </span>
        ) : null}
        <Input
          id={id}
          type="number"
          inputMode="decimal"
          step={step}
          min={min}
          value={value}
          onChange={(e) => {
            const raw = e.target.value
            onChange(raw === "" ? 0 : Number(raw))
          }}
          className={cn(
            "font-mono tabular-nums",
            prefix ? "pl-7" : "",
            "pr-16"
          )}
        />
        {unit ? (
          <span className="text-muted-foreground pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-xs whitespace-nowrap">
            {unit}
          </span>
        ) : null}
      </div>
      {hint ? <p className="text-muted-foreground/80 text-[11px]">{hint}</p> : null}
    </div>
  )
}
