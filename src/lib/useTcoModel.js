import { useMemo, useState } from "react"

import { DEFAULT_PAYLOAD, calculateTco } from "@/lib/calculateTco"

// Referência de conversão aproximada tokens <-> texto em português
export const CHARS_PER_TOKEN = 3.5
export const WORDS_PER_TOKEN = 0.75

export const DEFAULT_INPUTS = { ...DEFAULT_PAYLOAD }

const MODALITY_META = {
  payg: {
    name: "Pay-As-You-Go (API)",
    note: "Cobrança proporcional ao uso (N × custo por requisição)",
  },
  assignature: {
    name: "Assinatura",
    note: "Custo fixo mensal contratado",
  },
  dedicated: {
    name: "Infraestrutura Local / Dedicada",
    note: "Custo fixo mensal de infraestrutura própria",
  },
}

export function useTcoModel(initial = DEFAULT_INPUTS) {
  const [inputs, setInputs] = useState(initial)

  const setField = (key) => (value) =>
    setInputs((prev) => ({ ...prev, [key]: value }))

  const resetInputs = () => setInputs(DEFAULT_INPUTS)

  const model = useMemo(() => {
    const result = calculateTco(inputs)

    const modalities = [
      { key: "payg", cost: result.modalities_comparison.pay_as_you_go_usd, ...MODALITY_META.payg },
      {
        key: "assignature",
        cost: result.modalities_comparison.assignature_usd,
        ...MODALITY_META.assignature,
      },
      {
        key: "dedicated",
        cost: result.modalities_comparison.local_infra_usd,
        ...MODALITY_META.dedicated,
      },
    ]

    const bestKeyMap = {
      "Pay As You Go": "payg",
      Assignature: "assignature",
      "Local Infra": "dedicated",
    }
    const cheapestKey = bestKeyMap[result.recommendation.best_option] ?? "payg"
    const cheapest = modalities.find((m) => m.key === cheapestKey) ?? modalities[0]
    const priciest = modalities.reduce((max, m) => (m.cost > max.cost ? m : max), modalities[0])
    const savings = priciest.cost - cheapest.cost

    return {
      ...result,
      modalities,
      cheapest,
      priciest,
      savings,
      totalTokens: result.summary.total_monthly_tokens,
      totalInputTokens: result.summary.total_monthly_input_tokens,
      totalOutputTokens: result.summary.total_monthly_output_tokens,
      tokenVolumeBreakdown: result.token_volume_breakdown,
      paygCostBreakdown: result.payg_cost_breakdown_usd,
      costPerRequest: result.summary.cost_per_request_usd,
      costPer1kRequests: result.summary.cost_per_request_usd * 1000,
      breakEvenAssignature: result.break_even_analysis.breakeven_requests_vs_assignature,
      breakEvenInfra: result.break_even_analysis.breakeven_requests_vs_local_infra,
      justification: result.recommendation.justification,
    }
  }, [inputs])

  return { inputs, setField, resetInputs, model }
}
