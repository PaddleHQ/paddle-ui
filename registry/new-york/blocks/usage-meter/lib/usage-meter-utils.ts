import type {
  PaddleUsageBalance,
  PaddleUsageBalanceUnit,
  UsageMeterData,
} from "@/registry/new-york/blocks/usage-helpers/lib/usage-types"
import { readPlanUsage } from "@/registry/new-york/blocks/usage-helpers/lib/usage-format"

/**
 * Extracts the `UsageMeterData` display contract from a Paddle usage balance.
 *
 * `available` is the balance's `remaining.total`, which includes top-ups. The plan
 * figures use the `subscription` parts, so the bar shows the plan's allowance only.
 *
 * @param usageBalance - From `paddle.usageBalances.list(customerId)`
 * @param usageBalanceUnit - From `paddle.usageBalanceUnits.get(usageBalance.usageBalanceUnitId)`,
 *   for the name and unit label
 *
 * @example
 * const balances = await paddle.usageBalances.list(customerId).next()
 * const unit = await paddle.usageBalanceUnits.get(balances[0].usageBalanceUnitId)
 * const meter = mapUsageBalanceToMeterData(balances[0], unit)
 */
export function mapUsageBalanceToMeterData(
  usageBalance: PaddleUsageBalance,
  usageBalanceUnit?: PaddleUsageBalanceUnit | null
): UsageMeterData {
  const { available, planRemaining, planAllowance } = readPlanUsage(usageBalance)
  return {
    id: usageBalance.id,
    name: usageBalanceUnit?.name ?? "Usage",
    unitName: usageBalanceUnit?.unitName ?? "units",
    available,
    planRemaining,
    planAllowance,
  }
}
