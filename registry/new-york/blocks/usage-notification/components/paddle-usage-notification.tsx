"use client"

import * as React from "react"
import { mapUsageBalanceToNotificationData } from "@/registry/new-york/blocks/usage-notification/lib/usage-notification-utils"
import type {
  PaddleUsageBalance,
  PaddleUsageBalanceUnit,
} from "@/registry/new-york/blocks/usage-helpers/lib/usage-types"
import { UsageNotification, type UsageNotificationProps } from "./usage-notification"

export type PaddleUsageNotificationProps = {
  usageBalance: PaddleUsageBalance
  usageBalanceUnit?: PaddleUsageBalanceUnit | null
  /** Used-percent thresholds that show the notification. Defaults to 80, 95 and 100. */
  thresholds?: readonly number[]
  /** The subscription funding this balance. Its billing period goes in the notification id. */
  subscription?: { currentBillingPeriod?: { startsAt: string } | null } | null
} & Omit<UsageNotificationProps, "notification">

/**
 * Paddle-aware wrapper for `UsageNotification`.
 *
 * Accepts a usage balance entity (from `GET /customers/{customer_id}/usage-balances`),
 * works out whether it has crossed a threshold, and renders the notification —
 * or nothing if it hasn't.
 *
 * Display-only props (`onTopUp`, `onUpgrade`, `onDismiss`, `placement`, etc.)
 * are passed through. Track dismissals yourself by notification id.
 *
 * @example
 * <PaddleUsageNotification
 *   usageBalance={balance}
 *   usageBalanceUnit={unit}
 *   subscription={subscription}
 *   onTopUp={handleTopUp}
 * />
 */
export function PaddleUsageNotification({
  usageBalance,
  usageBalanceUnit,
  thresholds,
  subscription,
  ...uiProps
}: PaddleUsageNotificationProps) {
  const data = mapUsageBalanceToNotificationData(usageBalance, usageBalanceUnit, {
    thresholds,
    periodStartsAt: subscription?.currentBillingPeriod?.startsAt,
  })
  if (!data) return null
  return <UsageNotification notification={data} {...uiProps} />
}
