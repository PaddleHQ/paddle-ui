"use client"

import * as React from "react"
import { getUsageRenewalDate } from "@/registry/new-york/blocks/usage-helpers/lib/usage-dates"
import type {
  PaddleUsageBalance,
  PaddleUsageBalanceUnit,
} from "@/registry/new-york/blocks/usage-helpers/lib/usage-types"
import { mapUsageBalanceToMeterData } from "@/registry/new-york/blocks/usage-meter/lib/usage-meter-utils"
import { mapUsageBalanceToSources } from "@/registry/new-york/blocks/usage-balance-sources/lib/usage-balance-sources-utils"
import { UsageBalanceOverview, type UsageBalanceOverviewProps } from "./usage-balance-overview"

type SubscriptionInput = Parameters<typeof getUsageRenewalDate>[0]

export type PaddleUsageBalanceOverviewProps = {
  /**
   * Each balance with its unit. Fetch on your server:
   * `paddle.usageBalances.list(customerId)`, then
   * `paddle.usageBalanceUnits.get(usageBalance.usageBalanceUnitId)` for each.
   * The Node SDK doesn't return top-up expiry yet: pass the earliest top-up grant's `expires_at` from
   * `GET /customers/{customer_id}/usage-balances/{usage_balance_id}/grants`, or from your own records.
   * `undefined` renders the loading state.
   */
  usageBalances?: {
    usageBalance: PaddleUsageBalance
    usageBalanceUnit?: PaddleUsageBalanceUnit | null
    topUpExpiresAt?: string | null
  }[]
  /** The customer's subscription, for when the plan allowance renews. */
  subscription?: SubscriptionInput | null
} & Omit<UsageBalanceOverviewProps, "balances" | "sources" | "renewsAt">

/**
 * Paddle-aware wrapper for `UsageBalanceOverview`.
 *
 * @example
 * <PaddleUsageBalanceOverview
 *   usageBalances={[{ usageBalance: balance, usageBalanceUnit: unit }]}
 *   subscription={subscription}
 *   onTopUp={handleTopUp}
 * />
 */
export function PaddleUsageBalanceOverview({
  usageBalances,
  subscription,
  ...uiProps
}: PaddleUsageBalanceOverviewProps) {
  const renewsAt = subscription ? getUsageRenewalDate(subscription) : undefined
  const balances = usageBalances?.map(({ usageBalance, usageBalanceUnit }) =>
    mapUsageBalanceToMeterData(usageBalance, usageBalanceUnit)
  )
  const sources = usageBalances?.flatMap(({ usageBalance, usageBalanceUnit, topUpExpiresAt }) =>
    mapUsageBalanceToSources(usageBalance, usageBalanceUnit, { renewsAt, topUpExpiresAt })
  )
  return (
    <UsageBalanceOverview balances={balances} sources={sources} renewsAt={renewsAt} {...uiProps} />
  )
}
