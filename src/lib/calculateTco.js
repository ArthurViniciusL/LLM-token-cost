// ---------------------------------------------------------------------------
// Motor de cálculo de TCO — Pay As You Go vs. Assignature vs. Local Infra
//
// Implementa rigorosamente as fórmulas e regras de decisão especificadas:
//   1. payg_monthly_cost = (Vin_nc/1e6 * Pin_nc) + (Vin_c/1e6 * Pin_c) + (Vout/1e6 * Pout)
//        onde Vin_nc = input_tokens_no_cache_per_month
//              Vin_c  = input_tokens_cached_per_month
//              Vout   = output_tokens_per_month
//              Pin_nc = input_no_cache_cost_per_1m
//              Pin_c  = input_cache_cost_per_1m
//              Pout   = output_cost_per_1m
//   2. cost_per_req      = payg_monthly_cost / monthly_requests
//   3. assignature_cost  = assignature_monthly_cost
//   4. local_infra_cost  = dedicated_monthly_cost
//   5. breakeven_req_*   = custo_fixo / cost_per_req
//
// Observação: o consumo de tokens é informado diretamente como volumes
// mensais (não mais derivado de monthly_requests × tokens médios/req). Para
// fins de custo do Pay As You Go, o volume é dividido em 3 níveis de preço,
// já que provedores cobram entrada sem cache, entrada com cache (cache hit,
// mais barata) e saída a taxas diferentes. O custo por requisição é,
// portanto, derivado do custo mensal total — não o contrário.
//
// O usuário pode informar o volume de duas formas (token_volume_mode):
//   - "segmented": preenche os 3 volumes individualmente.
//   - "combined": preenche um único "Consumo geral de tokens (mês)"
//     (combined_tokens_per_month), que é dividido igualmente em 3 partes
//     (1/3 para cada nível), assumindo distribuição uniforme entre os
//     níveis de preço quando o usuário não sabe o detalhamento exato.
//
// A saída de calculateTco() é exatamente o contrato JSON definido:
//   { summary, modalities_comparison, break_even_analysis, recommendation }
// ---------------------------------------------------------------------------

export const DEFAULT_PAYLOAD = {
  monthly_requests: 0,
  token_volume_mode: "segmented",
  input_tokens_no_cache_per_month: 0,
  input_tokens_cached_per_month: 0,
  output_tokens_per_month: 0,
  combined_tokens_per_month: 0,
  input_no_cache_cost_per_1m: 0,
  input_cache_cost_per_1m: 0,
  output_cost_per_1m: 0,
  assignature_monthly_cost: 0,
  dedicated_monthly_cost: 0,
}

const n = (v) => (Number.isFinite(v) ? v : 0)

/** Divisão segura: evita NaN/Infinity quando o denominador é zero. */
const safeDiv = (numerator, denominator) => (denominator > 0 ? numerator / denominator : 0)

const round = (value, decimals) => {
  const factor = 10 ** decimals
  return Math.round((n(value) + Number.EPSILON) * factor) / factor
}

const fmtInt = (value) => Math.round(n(value)).toLocaleString("pt-BR")

/** Custo de um nível de token: (volume / 1e6) * preço por 1M. */
const tierCost = (volume, pricePer1m) => (n(volume) / 1_000_000) * n(pricePer1m)

export function calculateTco(payload) {
  const monthly_requests = n(payload.monthly_requests)

  const isCombinedMode = payload.token_volume_mode === "combined"

  let input_tokens_no_cache_per_month
  let input_tokens_cached_per_month
  let output_tokens_per_month

  if (isCombinedMode) {
    // Modo "somado": o usuário informa um único total e assumimos
    // distribuição igual (1/3) entre os 3 níveis de preço.
    const combined_tokens_per_month = n(payload.combined_tokens_per_month)
    const perTier = combined_tokens_per_month / 3
    input_tokens_no_cache_per_month = perTier
    input_tokens_cached_per_month = perTier
    output_tokens_per_month = perTier
  } else {
    // Modo "segmented": o usuário informa cada nível individualmente.
    input_tokens_no_cache_per_month = n(payload.input_tokens_no_cache_per_month)
    input_tokens_cached_per_month = n(payload.input_tokens_cached_per_month)
    output_tokens_per_month = n(payload.output_tokens_per_month)
  }

  const input_no_cache_cost_per_1m = n(payload.input_no_cache_cost_per_1m)
  const input_cache_cost_per_1m = n(payload.input_cache_cost_per_1m)
  const output_cost_per_1m = n(payload.output_cost_per_1m)

  const assignature_monthly_cost = n(payload.assignature_monthly_cost)
  const dedicated_monthly_cost = n(payload.dedicated_monthly_cost)

  // 1. Custo mensal do Pay As You Go — soma dos 3 níveis de preço
  const input_no_cache_cost = tierCost(input_tokens_no_cache_per_month, input_no_cache_cost_per_1m)
  const input_cache_cost = tierCost(input_tokens_cached_per_month, input_cache_cost_per_1m)
  const output_cost = tierCost(output_tokens_per_month, output_cost_per_1m)

  const payg_monthly_cost = input_no_cache_cost + input_cache_cost + output_cost

  // 2. Custo médio por requisição, derivado do custo mensal total
  const cost_per_req = safeDiv(payg_monthly_cost, monthly_requests)

  const total_monthly_input_tokens = input_tokens_no_cache_per_month + input_tokens_cached_per_month
  const total_monthly_tokens = total_monthly_input_tokens + output_tokens_per_month

  // 3-4. Custo mensal das demais modalidades
  const assignature_cost = assignature_monthly_cost
  const local_infra_cost = dedicated_monthly_cost

  // 5. Break-even: volume de requisições em que o PAYG se iguala ao custo fixo
  const breakeven_req_assignature = safeDiv(assignature_monthly_cost, cost_per_req)
  const breakeven_req_infra = safeDiv(dedicated_monthly_cost, cost_per_req)

  // ---- Diretrizes de decisão ----
  let best_option = "Pay As You Go"
  let justification = ""

  if (payg_monthly_cost <= assignature_cost && payg_monthly_cost <= local_infra_cost) {
    best_option = "Pay As You Go"
    justification =
      `O volume mensal informado (${fmtInt(monthly_requests)} req) não atinge a escala ` +
      `necessária para justificar custos fixos — o ponto de equilíbrio é de ` +
      `${fmtInt(breakeven_req_assignature)} req/mês frente à Assinatura e ` +
      `${fmtInt(breakeven_req_infra)} req/mês frente à Infra Local.`
  } else if (assignature_cost < payg_monthly_cost && assignature_cost <= local_infra_cost) {
    best_option = "Assignature"
    justification =
      `O volume mensal informado (${fmtInt(monthly_requests)} req) supera o ponto de ` +
      `equilíbrio da Assinatura (${fmtInt(breakeven_req_assignature)} req/mês), tornando o ` +
      `custo fixo mais vantajoso que o Pay As You Go.`
  } else {
    best_option = "Local Infra"
    justification =
      `O volume mensal informado (${fmtInt(monthly_requests)} req) supera o ponto de ` +
      `equilíbrio da Infraestrutura Local (${fmtInt(breakeven_req_infra)} req/mês), tornando o ` +
      `custo fixo dedicado a opção mais vantajosa.`
  }

  return {
    summary: {
      cost_per_request_usd: round(cost_per_req, 6),
      total_monthly_tokens: Math.round(total_monthly_tokens),
      total_monthly_input_tokens: Math.round(total_monthly_input_tokens),
      total_monthly_output_tokens: Math.round(output_tokens_per_month),
    },
    token_volume_breakdown: {
      input_no_cache: Math.round(input_tokens_no_cache_per_month),
      input_cache: Math.round(input_tokens_cached_per_month),
      output: Math.round(output_tokens_per_month),
    },
    payg_cost_breakdown_usd: {
      input_no_cache: round(input_no_cache_cost, 2),
      input_cache: round(input_cache_cost, 2),
      output: round(output_cost, 2),
    },
    modalities_comparison: {
      pay_as_you_go_usd: round(payg_monthly_cost, 2),
      assignature_usd: round(assignature_cost, 2),
      local_infra_usd: round(local_infra_cost, 2),
    },
    break_even_analysis: {
      breakeven_requests_vs_assignature: Math.round(breakeven_req_assignature),
      breakeven_requests_vs_local_infra: Math.round(breakeven_req_infra),
    },
    recommendation: {
      best_option,
      justification,
    },
  }
}
