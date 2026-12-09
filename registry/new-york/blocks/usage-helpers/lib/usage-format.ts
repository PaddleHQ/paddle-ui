import type { UsageTone } from "@/registry/new-york/blocks/usage-helpers/lib/usage-types"

/**
 * Formats a usage quantity. Usage is a count, not money, so there's no currency.
 *
 * @example
 * formatUsageCount(38000) // "38,000"
 * formatUsageCount(12.5) // "12.5"
 */
export function formatUsageCount(value: number, locale: string = "en-US"): string {
  return new Intl.NumberFormat(locale, { maximumFractionDigits: 2 }).format(value)
}

/** Paddle returns usage amounts as decimal strings. Missing or invalid values count as 0. */
export function parseUsageAmount(raw: string | null | undefined): number {
  const n = Number(raw)
  return Number.isFinite(n) ? n : 0
}

/** Percent of `allowance` used, from 0 to 100. */
export function usagePercent(used: number, allowance: number): number {
  if (allowance <= 0) return 0
  return Math.min(100, Math.max(0, (used / allowance) * 100))
}

/** Warning from 80% used, critical once the allowance is gone. */
export function usageTone(used: number, allowance: number): UsageTone {
  if (allowance <= 0) return "default"
  const percent = usagePercent(used, allowance)
  return percent >= 100 ? "critical" : percent >= 80 ? "warning" : "default"
}
