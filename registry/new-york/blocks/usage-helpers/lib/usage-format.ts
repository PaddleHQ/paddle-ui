import type {
  PaddleUsageBalance,
  UsageTone,
} from "@/registry/new-york/blocks/usage-helpers/lib/usage-types"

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

/** Whole percent for display. Rounds down, so it never reads 100% while some is left. */
export function wholeUsagePercent(percent: number): number {
  return Math.floor(percent)
}

export type PlanUsage = {
  /** Everything the customer can still use, including top-ups. */
  available: number
  planUsed: number
  planRemaining: number
  planAllowance: number
}

/**
 * The plan's share of a Paddle usage balance. Every usage component reads the balance
 * through this, so the meter, table and notification agree.
 *
 * The subscription parts add up every live subscription grant, so they include credit
 * rolled over from earlier periods. Only the grants endpoint can separate this period's.
 */
export function readPlanUsage(usageBalance: PaddleUsageBalance): PlanUsage {
  const { used, remaining } = usageBalance.balance
  const planUsed = parseUsageAmount(used.subscription)
  const planRemaining = parseUsageAmount(remaining.subscription)
  return {
    available: parseUsageAmount(remaining.total),
    planUsed,
    planRemaining,
    planAllowance: planUsed + planRemaining,
  }
}
