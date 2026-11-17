import type {
  PaddleUsageBalance,
  PaddleUsageBalanceUnit,
  UsageNotificationData,
} from "@/registry/new-york/blocks/usage-helpers/lib/usage-types"
import { parseUsageAmount } from "@/registry/new-york/blocks/usage-helpers/lib/usage-format"

export const DEFAULT_USAGE_THRESHOLDS = [80, 95, 100]

/**
 * The notification for the highest used-percent threshold this balance has
 * crossed, or `null` if it's below all of them.
 */
export function mapUsageBalanceToNotificationData(
  usageBalance: PaddleUsageBalance,
  usageBalanceUnit?: PaddleUsageBalanceUnit | null,
  thresholds: readonly number[] = DEFAULT_USAGE_THRESHOLDS
): UsageNotificationData | null {
  const used = parseUsageAmount(usageBalance.balance.used.total)
  const remaining = parseUsageAmount(usageBalance.balance.remaining.total)
  const overage = parseUsageAmount(usageBalance.balance.overage.total)
  const allowance = used + remaining
  const usedPercent =
    allowance > 0 ? Math.min(100, (used / allowance) * 100) : overage > 0 ? 100 : 0

  const crossed = thresholds.filter((t) => usedPercent >= t)
  if (!crossed.length) return null

  return {
    id: `${usageBalance.id}:${Math.max(...crossed)}`,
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
