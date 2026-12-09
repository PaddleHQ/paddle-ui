import type {
  PaddleUsageBalance,
  PaddleUsageBalanceUnit,
  UsageBalanceSourceData,
} from "@/registry/new-york/blocks/usage-helpers/lib/usage-types"
import { parseUsageAmount } from "@/registry/new-york/blocks/usage-helpers/lib/usage-format"

export type UsageBalanceSourceDates = {
  /** When the plan allowance resets. Use `getUsageRenewalDate(subscription)`. */
  renewsAt?: string | null
  /** When top-ups expire. Paddle doesn't return this, so pass it from your own records. */
  topUpExpiresAt?: string | null
}

/**
 * Splits a Paddle usage balance into where it comes from: the plan's allowance
 * (`remaining.subscription`) and top-ups (the rest of `remaining.total`). A source
 * with nothing in it is left out, so a balance can return zero, one, or two rows.
 *
 * Reads the plan figures the same way as `mapUsageBalanceToMeterData`, so the table
 * and the meter agree.
 *
 * @param usageBalance - From `paddle.usageBalances.list({ customerId })`
 * @param usageBalanceUnit - From `paddle.usageBalanceUnits.get(usageBalance.usageBalanceUnitId)`
 *
 * @example
 * const sources = mapUsageBalanceToSources(balance, unit, {
 *   renewsAt: getUsageRenewalDate(subscription),
 * })
 */
export function mapUsageBalanceToSources(
  usageBalance: PaddleUsageBalance,
  usageBalanceUnit?: PaddleUsageBalanceUnit | null,
  { renewsAt, topUpExpiresAt }: UsageBalanceSourceDates = {}
): UsageBalanceSourceData[] {
  const { used, remaining } = usageBalance.balance
  const name = usageBalanceUnit?.name ?? "Usage"
  const available = parseUsageAmount(remaining.total)
  const planRemaining = parseUsageAmount(remaining.subscription ?? remaining.total)
  const planAllowance = parseUsageAmount(used.subscription ?? used.total) + planRemaining
  const topUpRemaining = Math.max(0, available - planRemaining)

  const sources: UsageBalanceSourceData[] = []
  if (planAllowance > 0) {
    sources.push({
      id: `${usageBalance.id}-plan`,
      name,
      source: "plan",
      remaining: planRemaining,
      total: planAllowance,
      renewsAt,
    })
  }
  if (topUpRemaining > 0) {
    sources.push({
      id: `${usageBalance.id}-top-up`,
      name,
      source: "top-up",
      remaining: topUpRemaining,
      expiresAt: topUpExpiresAt,
    })
  }
  return sources
}
