export const fmtUSD = (value, opts = {}) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
    ...opts,
  }).format(Number.isFinite(value) ? value : 0)

export const fmtUSDPrecise = (value) =>
  fmtUSD(value, { minimumFractionDigits: 4, maximumFractionDigits: 4 })

export const fmtUSD6 = (value) =>
  fmtUSD(value, { minimumFractionDigits: 6, maximumFractionDigits: 6 })

export const fmtNumber = (value) =>
  new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 }).format(
    Number.isFinite(value) ? value : 0
  )

export const fmtCompactTokens = (value) =>
  new Intl.NumberFormat("en-US", {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(Number.isFinite(value) ? value : 0)

export const fmtTokensAsWords = (tokens) => {
  const words = tokens * 0.75
  return new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 0 }).format(words)
}
