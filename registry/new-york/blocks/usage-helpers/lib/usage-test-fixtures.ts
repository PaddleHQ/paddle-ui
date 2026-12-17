import type { PaddleUsageBalance } from "@/registry/new-york/blocks/usage-helpers/lib/usage-types"

/** A usage balance from `[total, subscription]` amounts, for tests. */
export function balance(
  used: [total: string, subscription: string],
  remaining: [total: string, subscription: string],
  overage = "0"
): PaddleUsageBalance {
  return {
    id: "ubl_01",
    usageBalanceUnitId: "ubu_01",
    balance: {
      used: { total: used[0], subscription: used[1] },
      remaining: { total: remaining[0], subscription: remaining[1] },
      overage: { total: overage, startedAt: null },
    },
  }
}
