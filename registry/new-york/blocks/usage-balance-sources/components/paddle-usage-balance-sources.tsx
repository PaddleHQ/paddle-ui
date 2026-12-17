"use client"

import * as React from "react"
import { getUsageRenewalDate } from "@/registry/new-york/blocks/usage-helpers/lib/usage-dates"
import type {
  PaddleUsageBalance,
  PaddleUsageBalanceUnit,
} from "@/registry/new-york/blocks/usage-helpers/lib/usage-types"
import { mapUsageBalanceToSources } from "@/registry/new-york/blocks/usage-balance-sources/lib/usage-balance-sources-utils"
import { UsageBalanceSources, type UsageBalanceSourcesProps } from "./usage-balance-sources"

type SubscriptionInput = Parameters<typeof getUsageRenewalDate>[0]

export type PaddleUsageBalanceSourcesProps = {
  /**
   * Each balance with its unit. Fetch on your server:
   * `paddle.usageBalances.list(customerId)`, then
   * `paddle.usageBalanceUnits.get(usageBalance.usageBalanceUnitId)` for each.
   * The Node SDK doesn't return top-up expiry yet: pass the earliest top-up grant's `expires_at` from
   * `GET /customers/{customer_id}/usage-balances/{usage_balance_id}/grants`, or from your own records.
   */
  usageBalances: {
    usageBalance: PaddleUsageBalance
    usageBalanceUnit?: PaddleUsageBalanceUnit | null
    topUpExpiresAt?: string | null
  }[]
  /** The customer's subscription, for when the plan allowance renews. */
  subscription?: SubscriptionInput | null
} & Omit<UsageBalanceSourcesProps, "sources">

/**
 * Paddle-aware wrapper for `UsageBalanceSources`.
 *
 * @example
 * <PaddleUsageBalanceSources
 *   usageBalances={[{ usageBalance: balance, usageBalanceUnit: unit }]}
 *   subscription={subscription}
 * />
 */
export function PaddleUsageBalanceSources({
  usageBalances,
  subscription,
  ...uiProps
}: PaddleUsageBalanceSourcesProps) {
  const renewsAt = subscription ? getUsageRenewalDate(subscription) : undefined
  const sources = usageBalances.flatMap(({ usageBalance, usageBalanceUnit, topUpExpiresAt }) =>
    mapUsageBalanceToSources(usageBalance, usageBalanceUnit, { renewsAt, topUpExpiresAt })
  )
  return <UsageBalanceSources sources={sources} {...uiProps} />
}
