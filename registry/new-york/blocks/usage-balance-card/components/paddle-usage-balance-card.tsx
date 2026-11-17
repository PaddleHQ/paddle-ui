"use client"

import * as React from "react"
import { mapUsageBalanceToMeterData } from "@/registry/new-york/blocks/usage-meter/lib/usage-meter-utils"
import { getUsageRenewalDate } from "@/registry/new-york/blocks/usage-balance-card/lib/usage-balance-card-utils"
import type {
  PaddleUsageBalance,
  PaddleUsageBalanceUnit,
} from "@/registry/new-york/blocks/usage-helpers/lib/usage-types"
import { UsageBalanceCard, type UsageBalanceCardProps } from "./usage-balance-card"

type SubscriptionInput = Parameters<typeof getUsageRenewalDate>[0]

export type PaddleUsageBalanceCardProps = {
  /**
   * Each balance with its unit. Fetch on your server:
   * `paddle.usageBalances.list({ customerId })`, then
   * `paddle.usageBalanceUnits.get(usageBalance.usageBalanceUnitId)` for each.
   */
  usageBalances: {
    usageBalance: PaddleUsageBalance
    usageBalanceUnit?: PaddleUsageBalanceUnit | null
  }[]
  /** The customer's subscription, for the renewal date. */
  subscription?: SubscriptionInput | null
} & Omit<UsageBalanceCardProps, "balances" | "renewsAt">

/**
 * Paddle-aware wrapper for `UsageBalanceCard`.
 *
 * @example
 * <PaddleUsageBalanceCard
 *   usageBalances={[{ usageBalance: balance, usageBalanceUnit: unit }]}
 *   subscription={subscription}
 *   onTopUp={() => openEmbed("top-up")}
 * />
 */
export function PaddleUsageBalanceCard({
  usageBalances,
  subscription,
  ...uiProps
}: PaddleUsageBalanceCardProps) {
  const balances = usageBalances.map(({ usageBalance, usageBalanceUnit }) =>
    mapUsageBalanceToMeterData(usageBalance, usageBalanceUnit)
  )
  return (
    <UsageBalanceCard
      balances={balances}
      renewsAt={subscription ? getUsageRenewalDate(subscription) : undefined}
      {...uiProps}
    />
  )
}
