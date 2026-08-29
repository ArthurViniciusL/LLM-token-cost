import { ChevronDown, Database, Gauge, RotateCcw, Server, Sigma, Users2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { FieldRow } from "@/components/tco/FieldRow"
import { StatCard } from "@/components/tco/StatCard"
import { ModalityComparison } from "@/components/tco/ModalityComparison"
import { RecommendationBanner } from "@/components/tco/RecommendationBanner"
import { TcoChart } from "@/components/tco/TcoChart"
import { MetricRow } from "@/components/tco/MetricRow"
import { useTcoModel } from "@/lib/useTcoModel"
import {
  fmtCompactTokens,
  fmtNumber,
  fmtTokensAsWords,
  fmtUSD,
  fmtUSD6,
} from "@/lib/format"

function App() {
  const { inputs, setField, resetInputs, model } = useTcoModel()

  const jsonPayload = {
    summary: model.summary,
    token_volume_breakdown: model.tokenVolumeBreakdown,
    payg_cost_breakdown_usd: model.paygCostBreakdown,
    modalities_comparison: model.modalities_comparison,
    break_even_analysis: model.break_even_analysis,
    recommendation: model.recommendation,
  }

  return (
    <div className="bg-background min-h-screen">
      <header className="border-border bg-card/60 sticky top-0 z-10 border-b backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-6 py-4 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
          <div className="flex items-center gap-3">
            <div className="bg-primary text-primary-foreground flex size-9 shrink-0 items-center justify-center rounded-md font-mono text-sm font-semibold">
              $
            </div>
            <div>
              <h1 className="text-foreground text-base leading-tight font-semibold">
                Calculadora de TCO de LLM
              </h1>
              <p className="text-muted-foreground text-xs leading-tight">
                Pay As You Go vs. Assignature vs. Local Infra
              </p>
            </div>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={resetInputs}
            className="w-fit gap-1.5"
          >
            <RotateCcw className="size-3.5" />
            Restaurar padrões
          </Button>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-8">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* ---------------- INPUT PANEL ---------------- */}
          <div className="lg:col-span-5">
            <Card className="lg:sticky lg:top-24">
              <CardHeader>
                <CardTitle>Parâmetros de entrada</CardTitle>
                <CardDescription>
                  Ajuste os valores abaixo — os resultados são recalculados automaticamente.
                </CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col gap-6">
                <section className="flex flex-col gap-4">
                  <h3 className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
                    Uso da API
                  </h3>
                  <FieldRow
                    id="monthly_requests"
                    label="Volume mensal de requisições"
                    unit="req/mês"
                    value={inputs.monthly_requests}
                    onChange={setField("monthly_requests")}
                    step={1000}
                  />
                  {/* <Tabs
                    value={inputs.token_volume_mode}
                    onValueChange={setField("token_volume_mode")}
                  >
                    <TabsList className="grid w-full grid-cols-2">
                      <TabsTrigger value="segmented">Segmentado</TabsTrigger>
                      <TabsTrigger value="combined">Somado</TabsTrigger>
                    </TabsList>
                    <TabsContent value="segmented" className="flex flex-col gap-4 pt-4">
                      <FieldRow
                        id="input_tokens_no_cache_per_month"
                        label="Entrada (sem cache) / mês"
                        unit="tok/mês"
                        value={inputs.input_tokens_no_cache_per_month}
                        onChange={setField("input_tokens_no_cache_per_month")}
                        step={1000}
                        hint={`≈ ${fmtTokensAsWords(inputs.input_tokens_no_cache_per_month)} palavras/mês`}
                      />
                      <FieldRow
                        id="input_tokens_cached_per_month"
                        label="Entrada (com cache) / mês"
                        unit="tok/mês"
                        value={inputs.input_tokens_cached_per_month}
                        onChange={setField("input_tokens_cached_per_month")}
                        step={1000}
                        hint={`≈ ${fmtTokensAsWords(inputs.input_tokens_cached_per_month)} palavras/mês`}
                      />
                      <FieldRow
                        id="output_tokens_per_month"
                        label="Saída / mês"
                        unit="tok/mês"
                        value={inputs.output_tokens_per_month}
                        onChange={setField("output_tokens_per_month")}
                        step={1000}
                        hint={`≈ ${fmtTokensAsWords(inputs.output_tokens_per_month)} palavras/mês`}
                      />
                    </TabsContent>
                    <TabsContent value="combined" className="pt-4">
                      <FieldRow
                        id="combined_tokens_per_month"
                        label="Consumo geral de tokens (mês)"
                        unit="tok/mês"
                        value={inputs.combined_tokens_per_month}
                        onChange={setField("combined_tokens_per_month")}
                        step={1000}
                        hint={`≈ ${fmtTokensAsWords(inputs.combined_tokens_per_month)} palavras/mês · dividido em partes iguais entre entrada sem cache, entrada com cache e saída`}
                      />
                    </TabsContent>
                  </Tabs> */}

                  <FieldRow
                    id="combined_tokens_per_month"
                    label="Consumo geral de tokens (mês)"
                    unit="tok/mês"
                    value={inputs.combined_tokens_per_month}
                    onChange={setField("combined_tokens_per_month")}
                    step={1000}
                    hint={`≈ ${fmtTokensAsWords(inputs.combined_tokens_per_month)} palavras/mês · dividido em partes iguais entre entrada sem cache, entrada com cache e saída`}
                  />
                </section>

                <Separator />

                <section className="flex flex-col gap-4">
                  <h3 className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
                    Preços Pay-As-You-Go (por 1M tokens)
                  </h3>
                  <FieldRow
                    id="input_no_cache_cost_per_1m"
                    label="Entrada (sem cache)"
                    prefix="$"
                    value={inputs.input_no_cache_cost_per_1m}
                    onChange={setField("input_no_cache_cost_per_1m")}
                    step={0.1}
                  />
                  <FieldRow
                    id="input_cache_cost_per_1m"
                    label="Entrada (com cache)"
                    prefix="$"
                    value={inputs.input_cache_cost_per_1m}
                    onChange={setField("input_cache_cost_per_1m")}
                    step={0.1}
                  />
                  <FieldRow
                    id="output_cost_per_1m"
                    label="Saída"
                    prefix="$"
                    value={inputs.output_cost_per_1m}
                    onChange={setField("output_cost_per_1m")}
                    step={0.1}
                  />
                </section>

                <Separator />

                <section className="flex flex-col gap-4">
                  <h3 className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
                    Custos fixos mensais
                  </h3>
                  <div className="grid grid-cols-2 gap-4">
                    <FieldRow
                      id="assignature_monthly_cost"
                      label="Assinatura (custo fixo)"
                      prefix="$"
                      value={inputs.assignature_monthly_cost}
                      onChange={setField("assignature_monthly_cost")}
                      step={10}
                    />
                    <FieldRow
                      id="dedicated_monthly_cost"
                      label="Infra Local / Dedicada"
                      prefix="$"
                      value={inputs.dedicated_monthly_cost}
                      onChange={setField("dedicated_monthly_cost")}
                      step={10}
                    />
                  </div>
                </section>
              </CardContent>
            </Card>
          </div>

          {/* ---------------- RESULTS PANEL ---------------- */}
          <div className="flex flex-col gap-6 lg:col-span-7">
            <RecommendationBanner
              cheapest={model.cheapest}
              priciest={model.priciest}
              savings={model.savings}
              justification={model.justification}
            />

            <Card>
              <CardHeader>
                <CardTitle>Consumo de tokens</CardTitle>
                <CardDescription>
                  Volumes mensais efetivos usados no cálculo, por nível de preço.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  <StatCard
                    icon={Gauge}
                    label="Entrada (sem cache)"
                    value={fmtCompactTokens(model.tokenVolumeBreakdown?.input_no_cache)}
                    suffix="tok/mês"
                  />
                  <StatCard
                    icon={Database}
                    label="Entrada (com cache)"
                    value={fmtCompactTokens(model.tokenVolumeBreakdown?.input_cache)}
                    suffix="tok/mês"
                  />
                  <StatCard
                    icon={Sigma}
                    label="Saída"
                    value={fmtCompactTokens(model.tokenVolumeBreakdown?.output)}
                    suffix="tok/mês"
                  />
                  <StatCard
                    icon={Server}
                    label="Total trafegado"
                    value={fmtCompactTokens(model.totalTokens)}
                    suffix="tok/mês"
                    className="border-primary/30 bg-accent"
                  />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Comparativo de modalidades</CardTitle>
                <CardDescription>
                  Pay As You Go vs. Assignature vs. Local Infra — custo mensal estimado para cada
                  modalidade.
                </CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col gap-6">
                <ModalityComparison
                  modalities={model.modalities}
                  cheapestKey={model.cheapest.key}
                />
                <TcoChart modalities={model.modalities} cheapestKey={model.cheapest.key} />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Métricas derivadas &amp; break-even</CardTitle>
                <CardDescription>Análise unitária e pontos de equilíbrio.</CardDescription>
              </CardHeader>
              <CardContent>
                <MetricRow
                  label="Custo — Entrada (sem cache)"
                  value={fmtUSD(model.paygCostBreakdown?.input_no_cache)}
                  unit="USD/mês"
                />
                <MetricRow
                  label="Custo — Entrada (com cache)"
                  value={fmtUSD(model.paygCostBreakdown?.input_cache)}
                  unit="USD/mês"
                />
                <MetricRow
                  label="Custo — Saída"
                  value={fmtUSD(model.paygCostBreakdown?.output)}
                  unit="USD/mês"
                />
                <MetricRow
                  label="Custo por requisição — Pay As You Go"
                  value={fmtUSD6(model.costPerRequest)}
                  unit="USD/req"
                />
                <MetricRow
                  label="Custo por 1.000 requisições — Pay As You Go"
                  value={fmtUSD(model.costPer1kRequests)}
                  unit="USD/1k req"
                />
                <MetricRow
                  label="Break-even vs. Assinatura"
                  value={fmtNumber(model.breakEvenAssignature)}
                  unit="req/mês"
                />
                <MetricRow
                  label="Break-even vs. Infra Local"
                  value={fmtNumber(model.breakEvenInfra)}
                  unit="req/mês"
                  isLast
                />
              </CardContent>
              <details className="group border-border mx-6 mb-6 rounded-md border">
                <summary className="text-muted-foreground flex cursor-pointer list-none items-center justify-between px-3 py-2 text-xs font-medium">
                  Ver payload JSON de saída
                  <ChevronDown className="size-3.5 transition-transform group-open:rotate-180" />
                </summary>
                <pre className="border-border text-muted-foreground overflow-x-auto border-t px-3 py-2 font-mono text-[11px] leading-relaxed">
                  {JSON.stringify(jsonPayload, null, 2)}
                </pre>
              </details>
            </Card>
          </div>
        </div>

        <footer className="text-muted-foreground mt-10 flex items-center gap-2 text-xs">
          <Users2 className="size-3.5" />
          <span>
            Calculadora de TCO de LLM — todos os cálculos ocorrem localmente no seu navegador.
          </span>
        </footer>
      </main>
    </div>
  )
}

export default App
