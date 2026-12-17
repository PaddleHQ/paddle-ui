import type {
  PaddleUsageBalance,
  PaddleUsageBalanceUnit,
  UsageNotificationData,
} from "@/registry/new-york/blocks/usage-helpers/lib/usage-types"
import {
  parseUsageAmount,
  readPlanUsage,
} from "@/registry/new-york/blocks/usage-helpers/lib/usage-format"

export const DEFAULT_USAGE_THRESHOLDS = [80, 95, 100]

export type UsageNotificationOptions = {
  /** Used-percent thresholds that show the notification. Defaults to 80, 95 and 100. */
  thresholds?: readonly number[]
  /**
   * Start of the subscription's current billing period, `subscription.currentBillingPeriod.startsAt`.
   * Part of the id, so a notification dismissed last period shows again this period.
   */
  periodStartsAt?: string | null
}

/**
 * The notification for the highest threshold of the plan's allowance this balance has
 * crossed, or `null` if it's below all of them. Measured against the plan, like the meter,
 * so both warn at the same point.
 */
export function mapUsageBalanceToNotificationData(
  usageBalance: PaddleUsageBalance,
  usageBalanceUnit?: PaddleUsageBalanceUnit | null,
  { thresholds = DEFAULT_USAGE_THRESHOLDS, periodStartsAt }: UsageNotificationOptions = {}
): UsageNotificationData | null {
  const {
    planUsed: used,
    planRemaining: remaining,
    planAllowance: allowance,
  } = readPlanUsage(usageBalance)
  const overage = parseUsageAmount(usageBalance.balance.overage.total)
  const usedPercent =
    allowance > 0 ? Math.min(100, (used / allowance) * 100) : overage > 0 ? 100 : 0

  const crossed = thresholds.filter((t) => usedPercent >= t)
  if (!crossed.length) return null

  return {
    id: [usageBalance.id, periodStartsAt, Math.max(...crossed)].filter(Boolean).join(":"),
    level: usedPercent >= 100 || overage > 0 ? "critical" : "warning",
    usageBalanceId: usageBalance.id,
    usageBalanceUnitId: usageBalance.usageBalanceUnitId,
    usedPercent,
    used,
    remaining,
    allowance,
    unitName: usageBalanceUnit?.unitName ?? "units",
  }
}
